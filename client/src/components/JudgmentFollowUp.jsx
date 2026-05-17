export default function JudgmentFollowUp({ evaluation, messageId, onSelectOption, disabled }) {
  // If an option has already been selected, show a subtle "answered" state
  if (evaluation.selectedOption) {
    return (
      <div className="mt-3 px-3 py-2 rounded-lg border border-[#2D2D2D] bg-[#1A1A1A]/50 flex items-center gap-2">
        <svg className="w-3.5 h-3.5 text-[#585858] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <p className="text-xs text-[#585858]">
          You chose:{' '}
          <span className="text-[#8E8EA0] font-medium">{evaluation.selectedOption}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-[#2D2D3D] bg-[#151520] overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-[#2D2D3D] bg-[#1A1A28]">
        <svg className="w-3.5 h-3.5 text-[#60A5FA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-xs font-semibold text-[#60A5FA] uppercase tracking-wider">
          Before I continue
        </span>
      </div>

      {/* Question + Options */}
      <div className="px-4 py-3">
        <p className="text-sm text-[#ECECEC] leading-relaxed mb-3 font-medium">
          {evaluation.followUpQuestion}
        </p>
        <div className="flex flex-col gap-2">
          {(evaluation.options || []).map((option) => (
            <button
              key={option}
              onClick={() => !disabled && onSelectOption(messageId, option)}
              disabled={disabled}
              className="text-sm px-3.5 py-2 rounded-full border border-[#3D3D3D] text-[#B4B4B4] text-left
                         hover:border-[#6D6D8D] hover:text-white hover:bg-[#1E1E32]
                         disabled:opacity-40 disabled:cursor-not-allowed
                         transition-all duration-150"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
