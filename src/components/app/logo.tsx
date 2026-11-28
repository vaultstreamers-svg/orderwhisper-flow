export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="grid size-7 place-items-center rounded-lg bg-brand shadow-glow">
        <svg viewBox="0 0 24 24" className="size-4 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M4 7h10M4 12h16M4 17h7" strokeLinecap="round" />
        </svg>
      </div>
      <span className="text-[15px] font-semibold tracking-tight">OrderFlow<span className="text-brand"> AI</span></span>
    </div>
  );
}
