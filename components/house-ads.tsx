/** The owner's own ad and two open spots. Shown when no paid sponsor is configured. */
export function HouseAds() {
  return (
    <aside aria-label="Advertising" className="my-10">
      <div className="flex flex-col gap-5 rounded-2xl border border-dashed border-line bg-paper-subtle px-5 py-5 sm:flex-row sm:items-center">
        <video
          className="w-full max-w-[220px] shrink-0 rounded-lg"
          controls
          playsInline
          preload="none"
          poster="/ads/operor-ad.jpg"
          width="576"
          height="720"
          aria-label="Operor advertisement video, 16 seconds"
        >
          <source src="/ads/operor-ad.mp4" type="video/mp4" />
        </video>
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">Advertisement</p>
          <a href="https://www.linkedin.com/company/operor-it" target="_blank" rel="sponsored noopener noreferrer" className="mt-2 block font-serif text-lg font-semibold text-ink no-underline hover:text-accent">
            Operor: Sharper minds. Smaller bills.
          </a>
          <p className="mt-1 text-sm text-muted leading-relaxed">
            Is your dev bill too big? Operor finds remote developers and testers for small software companies.
          </p>
          <a href="https://www.linkedin.com/company/operor-it" target="_blank" rel="sponsored noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent underline">
            Message Operor on LinkedIn →
          </a>
          <p className="mt-3 text-[11px] text-muted">Labour Finland and Operor have the same owner. This ad is not part of Labour Finland&apos;s sourced wage data.</p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {[1, 2].map((spot) => (
          <a key={spot} href="/advertise" className="block rounded-2xl border border-dashed border-line px-5 py-4 no-underline hover:border-accent">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted block">Ad space {spot}</span>
            <span className="mt-1 block font-serif text-base font-semibold text-ink">Your ad here</span>
            <span className="mt-3 text-[11px] text-muted block">$80 per spot. Contact us to book it →</span>
          </a>
        ))}
      </div>
    </aside>
  );
}
