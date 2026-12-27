/** The owner's own ad and two open spots, as a slim banner. Shown when there is no paid sponsor. */
export function HouseAds() {
  return (
    <aside aria-label="Advertising" className="my-4 grid gap-2 md:grid-cols-[minmax(0,1fr)_240px]">
      <div className="flex items-center gap-4 p-3 rounded-xl border border-line bg-paper-subtle">
        <a className="block w-24 shrink-0" href="/ads/operor-ad.mp4" target="_blank" rel="sponsored noopener">
          <img src="/ads/operor-watch.jpg" width="192" height="284" alt="Watch the Operor video, 16 seconds" className="block h-auto w-full rounded-lg" />
        </a>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Advertisement</p>
          <a href="https://www.linkedin.com/company/operor-it" target="_blank" rel="sponsored noopener noreferrer" className="block text-base font-bold leading-snug hover:underline text-ink">
            Operor: Sharper minds. Smaller bills.
          </a>
          <p className="mt-1 text-sm leading-snug text-muted">Remote developers and testers for small software companies.</p>
          <p className="mt-1 text-[11px] leading-snug text-muted">Same owner as Labour Finland. Not part of our wage data.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
        {[1, 2].map((spot) => (
          <a key={spot} href="/advertise" className="flex flex-col justify-center border-dashed px-3 py-2 no-underline rounded-xl border border-line bg-paper-subtle">
            <span className="text-sm font-bold text-ink">Your ad here</span>
            <span className="text-[11px] leading-snug text-muted">$80 for 1 month. Contact us →</span>
          </a>
        ))}
      </div>
    </aside>
  );
}
