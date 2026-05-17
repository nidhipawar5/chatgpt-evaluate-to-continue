export default function FeedbackRow({ feedback, onFeedback }) {
  if (feedback) {
    return (
      <div className="flex items-center gap-2 text-xs text-[#585858]">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <span>
          {feedback === 'yes'
            ? 'Useful flag — trains what we surface'
            : "Noted — we'll calibrate what to flag"}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs text-[#585858]">Was this flag useful?</span>
      <div className="flex gap-2">
        <button
          onClick={() => onFeedback('yes')}
          className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border border-[#3D3D3D] text-[#8E8EA0] hover:border-green-700 hover:text-green-400 hover:bg-green-950/20 transition-all"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
          </svg>
          Yes, helpful
        </button>
        <button
          onClick={() => onFeedback('no')}
          className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border border-[#3D3D3D] text-[#8E8EA0] hover:border-red-800 hover:text-red-400 hover:bg-red-950/20 transition-all"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v2a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
          </svg>
          Not really
        </button>
      </div>
    </div>
  );
}
