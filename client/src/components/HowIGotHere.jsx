export default function HowIGotHere({ evaluation }) {
  const rows = [
    { label: 'Assumed', value: evaluation.assumed },
    { label: 'Left out', value: evaluation.leftOut },
    { label: 'Less sure about', value: evaluation.lessSure },
  ];

  return (
    <div className="mt-3 rounded-md border border-amber-900/20 bg-[#120E00]/50 divide-y divide-amber-900/15 overflow-hidden">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex gap-0 text-xs">
          <div className="w-[100px] flex-shrink-0 px-3 py-2.5 text-amber-600/80 font-medium border-r border-amber-900/20">
            {label}
          </div>
          <div className="flex-1 px-3 py-2.5 text-amber-200/60 leading-relaxed">
            {value || '—'}
          </div>
        </div>
      ))}
    </div>
  );
}
