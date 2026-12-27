import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, breadcrumbJsonLd, SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Advertise with Labour Finland",
  description:
    "Sponsor a labelled placement on Labour Finland. Advertising stays outside sourced wage tables and does not change collective-agreement figures.",
  path: "/advertise",
});

export default function AdvertisePage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Advertise", href: "/advertise" },
  ];

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />

      <nav className="flex items-center text-xs font-medium text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-accent transition-colors no-underline text-muted">
          Home
        </Link>
        <svg className="mx-2 h-3.5 w-3.5 text-line-strong" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-ink font-semibold" aria-current="page">
          Advertise
        </span>
      </nav>

      <div className="mt-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-dark shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent"></span>
          Sponsorship
        </div>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-ink tracking-tight">
          Advertise with Labour Finland
        </h1>
        <p className="mt-4 text-lg text-muted leading-relaxed">
          Labour Finland publishes sourced wage and working-life information. A sponsor can buy a clearly labelled placement. A sponsor cannot buy a wage figure, a ranking, or a change to a collective-agreement table.
        </p>
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-cream p-6 sm:p-7 shadow-card">
        <h2 className="font-serif text-2xl font-semibold text-ink">Editorial independence</h2>
        <p className="mt-3 text-sm text-muted leading-relaxed">{SITE.independence}</p>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          Sponsor copy sits outside the sourced data boxes: it is not inside a TES wage table, a Statistics Finland card, or a source citation. Every live placement is labelled <strong className="text-ink">Advertisement</strong> and uses a sponsored link.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-ink">What a placement looks like</h2>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          This frame is an example. It is not a paid placement.
        </p>
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-paper-subtle px-5 py-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">Advertisement</p>
          <p className="mt-2 font-serif text-lg font-semibold text-ink">Sponsor name</p>
          <p className="mt-1 text-sm text-muted leading-relaxed">One or two lines of sponsor text, with a link to the sponsor&apos;s own site.</p>
          <p className="mt-2 text-[11px] text-muted">Paid placement. It is not part of Labour Finland&apos;s sourced wage data.</p>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-line bg-cream p-6 shadow-card">
          <h2 className="font-serif text-xl font-semibold text-ink">Suitable sponsors</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Employers explaining their own vacancies or workplaces</li>
            <li>Education and language providers</li>
            <li>Relocation, housing, or banking services for people moving to Finland</li>
            <li>Unions or employer organisations linking to their own agreement texts</li>
          </ul>
        </article>
        <article className="rounded-2xl border border-line bg-cream p-6 shadow-card">
          <h2 className="font-serif text-xl font-semibold text-ink">What we do not sell</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Placement inside a verified wage table or citation</li>
            <li>Changes to TES amounts, grades, or validity dates</li>
            <li>Unlabelled endorsements or “recommended wage” badges</li>
            <li>A publisher ID or ad unit before a sponsor is actually agreed</li>
          </ul>
        </article>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-paper-subtle p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-ink">Two ad spots are open</h2>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          The top of the home page and of the wage pages shows an advertisement for Operor, a business with the same owner as this site, and two open spots marked “Your ad here”. To replace them with a paid sponsor, the site owner sets these environment variables and redeploys:
        </p>
        <ul className="mt-4 space-y-2 font-mono text-xs text-ink">
          <li>NEXT_PUBLIC_SPONSOR_ENABLED=true</li>
          <li>NEXT_PUBLIC_SPONSOR_NAME</li>
          <li>NEXT_PUBLIC_SPONSOR_HREF</li>
        </ul>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          <span className="font-mono text-xs text-ink">NEXT_PUBLIC_SPONSOR_TEXT</span> is optional supporting copy. If any required value is missing, or the link is not an http(s) URL, the slot keeps showing the Operor advertisement and the open spots.
        </p>
        <p className="mt-4 text-sm text-muted leading-relaxed">
          Each open spot costs $80 for 1 month. To book one, message the site owner through the{" "}
          <a href="https://www.linkedin.com/company/operor-it" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline">
            Operor page on LinkedIn
          </a>
          . Include the pages you want, the proposed wording, and the destination URL.
        </p>
      </section>
    </main>
  );
}
