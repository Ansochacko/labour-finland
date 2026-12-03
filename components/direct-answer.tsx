import Link from "next/link";
import type { DirectAnswerModel } from "@/lib/direct-answers";

export function DirectAnswer({ answer }: { answer: DirectAnswerModel }) {
  const extraFaqs = answer.faqs.slice(1);

  return (
    <section
      aria-labelledby="direct-answer-heading"
      className="mt-8 max-w-4xl rounded-2xl border border-line bg-paper-subtle p-6"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-accent-dark">Direct answer</p>
      <h2 id="direct-answer-heading" className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
        {answer.heading}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-ink">{answer.lead}</p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
          <caption className="sr-only">{answer.heading}</caption>
          <tbody>
            {answer.rows.map((row) => (
              <tr key={row.label} className="border-t border-line align-top">
                <th scope="row" className="w-[34%] py-2.5 pr-4 font-semibold text-ink">
                  {row.label}
                </th>
                <td className="py-2.5 text-ink-light">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">{answer.note}</p>

      {answer.links.length ? (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {answer.links.map((link) => (
            <Link key={link.href} href={link.href} className="font-semibold text-accent hover:underline">
              {link.label} →
            </Link>
          ))}
        </div>
      ) : null}

      {extraFaqs.length ? (
        <div className="mt-5 space-y-4 border-t border-line pt-4">
          {extraFaqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-sm font-semibold text-ink">{faq.question}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{faq.answer}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
