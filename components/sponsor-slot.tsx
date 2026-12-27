import { HouseAds } from "@/components/house-ads";
import { sponsorPlacement } from "@/lib/sponsor";

/**
 * Labelled sponsor placement. Shows the house ad and two open spots until a sponsor is configured.
 * Place it outside sourced wage tables, statistics cards, and citation boxes.
 */
export function SponsorSlot({ slot }: { slot: string }) {
  const sponsor = sponsorPlacement(slot);
  if (!sponsor) return <HouseAds />;

  return (
    <aside aria-label="Advertisement" data-sponsor-slot={sponsor.slot} className="my-10">
      <div className="rounded-2xl border border-dashed border-line bg-paper-subtle px-5 py-4">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">Advertisement</p>
        <a
          href={sponsor.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="mt-2 block font-serif text-lg font-semibold text-ink no-underline hover:text-accent"
        >
          {sponsor.name}
        </a>
        {sponsor.text ? <p className="mt-1 text-sm text-muted leading-relaxed">{sponsor.text}</p> : null}
        <p className="mt-2 text-[11px] text-muted">
          Paid placement. It is not part of Labour Finland&apos;s sourced wage data.
        </p>
      </div>
    </aside>
  );
}
