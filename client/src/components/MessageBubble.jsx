import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import EvaluationLayer from './EvaluationLayer';
import JudgmentFollowUp from './JudgmentFollowUp';
import ChatGPTLogo from './ChatGPTLogo';

const ChatGPTIcon = () => (
  <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 mt-0.5">
    <ChatGPTLogo size={22} />
  </div>
);

const mdComponents = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    return !inline && match ? (
      <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" {...props}>
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    ) : (
      <code
        className="bg-[#2D2D2D] px-1.5 py-0.5 rounded text-[0.85em] font-mono text-[#E2E8F0]"
        {...props}
      >
        {children}
      </code>
    );
  },
};

function UserBubble({ message }) {
  return (
    <div className="flex justify-end px-4 py-3">
      <div className="max-w-[85%] md:max-w-[75%]">
        {message.isFollowUpResponse && (
          <p className="text-[10px] text-[#585858] mb-1 text-right">Answered follow-up</p>
        )}
        <div className="bg-[#1a1a1a] text-[#ececec] rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    </div>
  );
}

function AssistantBubble({ message, onSelectOption, onFeedback, isLoading }) {
  const hasEval = !!message.evaluation;
  const optionSelected = message.evaluation?.selectedOption;

  return (
    <div className="group flex gap-4 px-4 py-5 hover:bg-[#0f0f0f]/60 transition-colors">
      <ChatGPTIcon />
      <div className="flex-1 min-w-0">
        {/* Main response content */}
        <div className="prose-chat text-[15px] text-[#ECECEC]">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Evaluation layer */}
        {hasEval && (
          <>
            <EvaluationLayer
              evaluation={message.evaluation}
              messageId={message._id}
              onFeedback={onFeedback}
            />
            <JudgmentFollowUp
              evaluation={message.evaluation}
              messageId={message._id}
              onSelectOption={onSelectOption}
              disabled={isLoading || !!optionSelected}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function MessageBubble({ message, onSelectOption, onFeedback, isLoading }) {
  if (message.role === 'user') return <UserBubble message={message} />;
  return (
    <AssistantBubble
      message={message}
      onSelectOption={onSelectOption}
      onFeedback={onFeedback}
      isLoading={isLoading}
    />
  );
}
