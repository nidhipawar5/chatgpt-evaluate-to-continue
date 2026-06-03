import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash';

if (!API_KEY) {
  console.warn('[geminiService] VITE_GEMINI_API_KEY is not set.');
}

const genAI = new GoogleGenerativeAI(API_KEY || '');

// ─── Fallback used when the evaluation JSON cannot be parsed ──────────────────
const FALLBACK_EVALUATION = {
  evaluationSentence: 'Review the key claims in this response before relying on them in your work.',
  dimension: 'uncertainty',
  assumed: 'The AI made assumptions about your context and intended use.',
  leftOut: 'Additional specifics about your situation may change parts of this answer.',
  lessSure: 'Some details here should be independently verified before use.',
  followUpQuestion: 'How are you planning to use this response?',
  options: [
    "I'll use it directly",
    'I need to verify specific claims first',
    'I want more detail on a section',
    'I need it adapted for my situation',
    "I'm not sure yet",
  ],
};

// ─── Retry wrapper (handles 429 rate-limit and 503 transient errors) ────────────
async function withRetry(fn, maxRetries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const errMsg = String(err?.message || '');
      const isRetryable =
        err?.status === 429 ||
        err?.status === 503 ||
        errMsg.includes('quota') ||
        errMsg.includes('429') ||
        errMsg.includes('503') ||
        errMsg.includes('overloaded') ||
        errMsg.includes('Service Unavailable');

      if (!isRetryable || attempt === maxRetries) throw err;

      let delayMs = Math.min(1000 * 2 ** attempt, 16000); // 2s, 4s, 8s…
      const retryInfo = err?.errorDetails?.find((d) =>
        d['@type']?.includes('RetryInfo')
      );
      if (retryInfo?.retryDelay) {
        const seconds = parseInt(retryInfo.retryDelay, 10);
        if (!isNaN(seconds)) delayMs = seconds * 1000 + 500;
      }

      const code = err?.status || (errMsg.includes('503') ? 503 : 429);
      console.warn(`Gemini ${code} — retrying in ${delayMs}ms (attempt ${attempt}/${maxRetries})…`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

// ─── Main response ─────────────────────────────────────────────────────────────
export async function generateMainResponse(messages) {
  return withRetry(async () => {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction:
        'You are a helpful, knowledgeable AI assistant. Provide clear, thorough, and accurate responses. Use markdown formatting (headers, lists, code blocks) when it improves readability. Be direct and substantive.',
    });

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1];
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage.content);
    return result.response.text();
  });
}

// ─── Evaluation (structured JSON) ─────────────────────────────────────────────
export async function generateEvaluation(question, aiResponse) {
  const prompt = `You are an expert AI output evaluator. Analyze this question-response pair and produce structured evaluation data that helps the user think critically before using the response.

ORIGINAL QUESTION:
${question}

AI RESPONSE:
${aiResponse}

Respond ONLY with a valid JSON object — no markdown, no preamble. Use this exact schema:

{
  "evaluationSentence": "1–2 sentences identifying the single most important thing to know before using this response. Be specific to THIS response, never generic. Flag the most critical concern: date-sensitivity, a key assumption, a completeness gap, a reasoning weakness, or a specific claim that needs verification.",
  "dimension": "one of: correctness | completeness | reasoning | usefulness | uncertainty",
  "assumed": "What the AI specifically assumed about the user's intent, context, expertise, or situation that may be inaccurate.",
  "leftOut": "What relevant information, caveats, or context is absent from this response that could matter.",
  "lessSure": "The specific claim, statistic, date, or reasoning step in this response the AI is least confident about.",
  "followUpQuestion": "A question that forces the user to evaluate the response against their real situation — not generic like 'want me to continue?' but something requiring actual judgment about applicability.",
  "options": ["Concrete option A", "Concrete option B", "Concrete option C", "Concrete option D", "I'm not sure yet"]
}`;

  return withRetry(async () => {
    const model = genAI.getGenerativeModel({ model: MODEL });
    const result = await model.generateContent(prompt);
    const raw = result.response
      .text()
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    try {
      return JSON.parse(raw);
    } catch {
      console.error('Evaluation JSON parse failed, using fallback. Raw:', raw.slice(0, 200));
      return FALLBACK_EVALUATION;
    }
  });
}

// ─── Follow-up response ────────────────────────────────────────────────────────
export async function generateFollowUpResponse(conversationHistory, selectedOption, followUpQuestion) {
  return withRetry(async () => {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: `You are a helpful AI assistant. The user was shown your previous response along with this follow-up question: "${followUpQuestion}". They selected: "${selectedOption}". Respond specifically to what they indicated — adapt, extend, or go deeper based on their choice. Do not repeat what you already covered. Be direct and concrete.`,
    });

    const history = conversationHistory.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(
      `Based on my answer — "${selectedOption}" — please continue.`
    );
    return result.response.text();
  });
}
