/** The website's wine and gold banner with its wavy lower edge. */
export function Wash({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative overflow-hidden text-white ${className}`}>
      {/* Stops short of the edge so no sliver of colour shows below the wave */}
      <div aria-hidden className="wash absolute inset-x-0 bottom-1 top-0"><div className="rays h-full" /></div>
      <div className="relative">{children}</div>
      <svg viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden className="absolute inset-x-0 bottom-0 h-16 w-full text-canvas sm:h-20">
        <path fill="currentColor" d="M0 22C90 4 150 58 250 62S390 40 470 78s120 20 200 44 130-24 210-42 130 22 230 12 130-60 210-52 70-26 120-22v122H0z" />
      </svg>
    </div>
  );
}
