import ChatGPTLogo from './ChatGPTLogo';

export default function LoadingDots() {
  return (
    <div className="flex gap-4 px-4 py-5">
      {/* ChatGPT icon */}
      <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 mt-0.5">
        <ChatGPTLogo size={22} />
      </div>
      <div className="flex items-center gap-1 pt-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-[#8E8EA0] animate-bounce"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: '1s' }}
          />
        ))}
      </div>
    </div>
  );
}
