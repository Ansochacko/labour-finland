import { engine, getDataset, statfinFor, statfinMeta } from "@/lib/dataset";
import { grossFromHourly } from "@/lib/gross-pay";
import type { Supplement, WageRecord } from "@/lib/wage-engine";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const PRIORITY_OCCUPATIONS = new Set(["cleaner", "restaurant-worker", "practical-nurse"]);

export function formatEuroAmount(amount: number) {
  const cents = Math.abs(Math.round(amount * 100)) % 100;
  return new Intl.NumberFormat("en-FI", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents === 0 ? 0 : 2,
    maximumFractionDigits: cents === 0 ? 0 : 2,
  }).format(amount);
}

export const NET_PAY_NOTE =
  "These figures are gross. On a Finnish payslip, employee pension (TyEL) is about 7.15% and unemployment insurance about 0.79%, and income tax is the rate on your tax card (verokortti). Labour Finland does not calculate a personal net salary.";

export type AnswerRow = { label: string; value: string };
export type AnswerLink = { href: string; label: string };
export type AnswerFaq = { question: string; answer: string };

export type DirectAnswerModel = {
  title: string;
  description: string;
  heading: string;
  lead: string;
  rows: AnswerRow[];
  note: string;
  links: AnswerLink[];
  faqs: AnswerFaq[];
  dateModified?: string;
};

export type CalculatorExample = {
  label: string;
  detail: string;
  hourly: string;
  hours: string;
  hourlyLabel: string;
  monthlyLabel: string;
  weeklyLabel: string;
  annualLabel: string;
  calculatorHref: string;
  sourceHref: string;
  sourceLabel: string;
};

type Band = {
  records: WageRecord[];
  min: WageRecord;
  max: WageRecord;
  fromLabel: string;
  supplements: Supplement[];
  dateModified?: string;
};

let cachedDataset: ReturnType<typeof getDataset> | undefined;

function dataset() {
  if (!cachedDataset) cachedDataset = getDataset();
  return cachedDataset;
}

function formatDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

function bandFor(occupationId: string): Band | null {
  const records = engine.eligibleWageRecords(dataset(), occupationId);
  if (!records.length) return null;
  const min = records.reduce((best, record) => (record.wage.amount < best.wage.amount ? record : best));
  const max = records.reduce((best, record) => (record.wage.amount > best.wage.amount ? record : best));
  const froms = [...new Set(records.map((record) => record.effective_from))];
  const untils = [...new Set(records.map((record) => record.effective_until || ""))];
  let fromLabel = "the current verified table";
  if (froms.length === 1) {
    fromLabel =
      untils.length === 1 && untils[0]
        ? `${formatDay(froms[0])} to ${formatDay(untils[0])}`
        : formatDay(froms[0]);
  }
  const supplements = engine
    .getApplicableSupplements(dataset(), records[0])
    .filter((item) => typeof item.amount === "number" && (item.amount as number) > 0);
  const verified = [...new Set(records.map((record) => record.last_verified))].sort();
  return {
    records,
    min,
    max,
    fromLabel,
    supplements,
    dateModified: verified.at(-1),
  };
}

function hourlyRange(band: Band) {
  const low = formatEuroAmount(band.min.wage.amount);
  const high = formatEuroAmount(band.max.wage.amount);
  return low === high ? `${low}/h` : `${low}–${high}/h`;
}

function monthlyRange(band: Band) {
  const amounts = band.records
    .map((record) => record.wage.monthly_amount)
    .filter((amount): amount is number => typeof amount === "number");
  if (!amounts.length) return null;
  const low = formatEuroAmount(Math.min(...amounts));
  const high = formatEuroAmount(Math.max(...amounts));
  return low === high ? `${low}/month` : `${low}–${high}/month`;
}

function experienceLabel(record: WageRecord) {
  if (record.classification?.experience) return record.classification.experience;
  const level = record.classification?.experience_level;
  if (level && /^\d+y$/.test(level)) return `${level.slice(0, -1)} years`;
  return null;
}

function rowName(record: WageRecord) {
  const parts = [record.classification?.grade, experienceLabel(record)];
  if (record.classification?.region === "other-finland") parts.push("Other Finland");
  return parts.filter(Boolean).join(", ") || "Published row";
}

function moneyPair(record: WageRecord) {
  const hourly = `${formatEuroAmount(record.wage.amount)}/h`;
  return typeof record.wage.monthly_amount === "number"
    ? `${hourly} · ${formatEuroAmount(record.wage.monthly_amount)}/month`
    : hourly;
}

function supplementSentence(items: Supplement[]) {
  if (!items.length) return "";
  const parts = items.map((item) => `${item.name} +${formatEuroAmount(item.amount as number)}/h`);
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function shortAdditions(items: Supplement[]) {
  if (!items.length) return "";
  const parts = items.map((item, index) => {
    const name = item.name.replace(/ supplement$/i, "");
    const label = index === 0 ? name : name.toLowerCase();
    return `${label} +${formatEuroAmount(item.amount as number)}/h`;
  });
  return parts.join(", ");
}

function calculatorHref(hourly: number, hours = "37.5") {
  return `/calculator?hourly_wage=${hourly.toFixed(2)}&hours=${hours}`;
}

function statfinSentence(occupationId: string) {
  const stat = statfinFor(occupationId);
  if (!stat) return null;
  return `Statistics Finland ${statfinMeta.statistic_year} median earnings for ${stat.statfin_occupation} were ${formatEuroAmount(stat.median_monthly_eur)} a month gross. That is official statistics, not a TES minimum.`;
}

function calculatorDifference(record: WageRecord) {
  const estimate = grossFromHourly(record.wage.amount, 37.5);
  return `The salary calculator estimates monthly gross as hourly × weekly hours × 52 ÷ 12. At ${formatEuroAmount(record.wage.amount)}/h and 37.5 hours, that is ${formatEuroAmount(estimate.monthly)} a month. A monthly amount printed in the collective agreement can use a different divisor, so the two figures do not have to match.`;
}

function withSharedFaqs(model: Omit<DirectAnswerModel, "faqs">, extra: AnswerFaq[]): DirectAnswerModel {
  return {
    ...model,
    faqs: [{ question: model.heading, answer: model.lead }, ...extra],
  };
}

function cleanerAnswer(band: Band): DirectAnswerModel {
  const grade2 = band.records.find((record) => record.classification?.grade === "Grade 2");
  const monthly = monthlyRange(band);
  const additions = supplementSentence(band.supplements);
  const grade2Sentence = grade2
    ? ` Grade 2 is ${moneyPair(grade2)}.`
    : "";
  const additionSentence = additions
    ? ` ${additions} can apply on top of the scale when the agreement's conditions are met.`
    : "";
  const lead = `From ${band.fromLabel}, the Property Services collective-agreement scale for cleaners in Finland is ${hourlyRange(band)}${monthly ? ` (${monthly})` : ""}.${grade2Sentence}${additionSentence} These amounts are gross TES minima.`;
  const market = statfinSentence("cleaner");
  const briefAdditions = shortAdditions(band.supplements);
  const description = `${hourlyRange(band)}${monthly ? ` (${monthly})` : ""} on the Property Services TES.${grade2 ? ` Grade 2 is ${formatEuroAmount(grade2.wage.amount)}/h.` : ""}${briefAdditions ? ` ${briefAdditions}.` : ""} Gross, not take-home.`;

  return withSharedFaqs(
    {
      title: `Cleaner Salary in Finland 2026: ${formatEuroAmount(band.min.wage.amount)} to ${formatEuroAmount(band.max.wage.amount)}/h`,
      description,
      heading: "What is a cleaner salary in Finland in 2026?",
      lead,
      dateModified: band.dateModified,
      rows: [
        { label: "Hourly TES scale", value: hourlyRange(band) },
        ...(monthly ? [{ label: "Monthly TES scale", value: monthly }] : []),
        ...(grade2 ? [{ label: "Grade 2", value: moneyPair(grade2) }] : []),
        { label: "Lowest published row", value: `${rowName(band.min)} · ${moneyPair(band.min)}` },
        { label: "Highest published row", value: `${rowName(band.max)} · ${moneyPair(band.max)}` },
        ...(additions ? [{ label: "Shift additions", value: additions }] : []),
        { label: "In force", value: band.fromLabel },
        ...(market ? [{ label: "Market context", value: market }] : []),
        { label: "Net pay", value: "Not estimated. Gross scale only." },
      ],
      note: calculatorDifference(grade2 || band.min),
      links: [
        {
          href: calculatorHref((grade2 || band.min).wage.amount),
          label: `Calculate monthly gross for ${formatEuroAmount((grade2 || band.min).wage.amount)}/h`,
        },
        {
          href: "/working-in-finland/how-to-read-finnish-payslip",
          label: "How a Finnish payslip shows gross and net",
        },
      ],
    },
    [
      { question: "Is the cleaner salary figure net pay?", answer: NET_PAY_NOTE },
      {
        question: "Why might the salary calculator show a different monthly amount?",
        answer: calculatorDifference(grade2 || band.min),
      },
    ]
  );
}

function restaurantAnswer(band: Band): DirectAnswerModel {
  const monthly = monthlyRange(band);
  const additions = supplementSentence(band.supplements);
  const sunday =
    "Sunday work carries the statutory 100% increase on the base hourly wage under the Working Hours Act.";
  const lead = `From ${band.fromLabel}, the Hotel, Restaurant and Leisure Industry wage scale is ${hourlyRange(band)}${monthly ? ` (${monthly})` : ""}. The lowest published row is ${rowName(band.min)} at ${moneyPair(band.min)}. The highest published row is ${rowName(band.max)} at ${moneyPair(band.max)}. A job title does not select the pay group.${additions ? ` ${additions} can apply when the agreement's conditions are met.` : ""} ${sunday} These amounts are gross TES minima.`;
  const briefAdditions = shortAdditions(band.supplements);
  const description = `${hourlyRange(band)}${monthly ? ` (${monthly})` : ""} on the hospitality TES from ${band.fromLabel}.${briefAdditions ? ` ${briefAdditions},` : ""} Sunday +100%. Gross, not net.`;

  return withSharedFaqs(
    {
      title: `Restaurant Worker Salary in Finland 2026: ${formatEuroAmount(band.min.wage.amount)}/h+`,
      description,
      heading: "What is a restaurant worker salary in Finland in 2026?",
      lead,
      dateModified: band.dateModified,
      rows: [
        { label: "Hourly TES scale", value: hourlyRange(band) },
        ...(monthly ? [{ label: "Monthly TES scale", value: monthly }] : []),
        { label: "Lowest published row", value: `${rowName(band.min)} · ${moneyPair(band.min)}` },
        { label: "Highest published row", value: `${rowName(band.max)} · ${moneyPair(band.max)}` },
        {
          label: "Shift additions",
          value: [additions, "Sunday +100% of the base hourly wage (statutory)"].filter(Boolean).join(". "),
        },
        { label: "In force", value: `From ${band.fromLabel}` },
        { label: "Net pay", value: "Not estimated. Gross scale only." },
      ],
      note: calculatorDifference(band.min),
      links: [
        {
          href: calculatorHref(band.min.wage.amount),
          label: `Calculate monthly gross for ${formatEuroAmount(band.min.wage.amount)}/h`,
        },
        {
          href: calculatorHref(band.min.wage.amount, "20"),
          label: `Part-time example: ${formatEuroAmount(band.min.wage.amount)}/h at 20 hours`,
        },
        {
          href: "/working-in-finland/sunday-pay-finland",
          label: "Sunday pay rules",
        },
      ],
    },
    [
      { question: "Is the restaurant worker salary figure net pay?", answer: NET_PAY_NOTE },
      {
        question: "Why might the salary calculator show a different monthly amount?",
        answer: calculatorDifference(band.min),
      },
    ]
  );
}

function nurseAnswer(band: Band): DirectAnswerModel {
  const estimate = grossFromHourly(band.min.wage.amount, 37.5);
  const market = statfinSentence("practical-nurse");
  const estimateSentence = `The published rows do not include a monthly amount. At ${formatEuroAmount(band.min.wage.amount)}/h and 37.5 hours, the salary calculator estimates ${formatEuroAmount(estimate.monthly)} gross a month (hourly × hours × 52 ÷ 12). That estimate is not a TES monthly figure.`;
  const lead = `From ${band.fromLabel}, the published private social services table for Other Finland is ${hourlyRange(band)}. The lowest row is ${rowName(band.min)} at ${formatEuroAmount(band.min.wage.amount)}/h. The highest row is ${rowName(band.max)} at ${formatEuroAmount(band.max.wage.amount)}/h. A practical-nurse job title does not select the pay class. These rows are not used for Helsinki, Espoo, Kauniainen, or Vantaa, and they are not the public-sector SOTE scale. ${estimateSentence}${market ? ` ${market}` : ""}`;
  const description = `${hourlyRange(band)} gross. Private social services TES, Other Finland, from ${band.fromLabel}. Job title does not set the class. Not capital-region or public-sector pay.`;

  return withSharedFaqs(
    {
      title: `Practical Nurse Salary in Finland 2026: from ${formatEuroAmount(band.min.wage.amount)}/h`,
      description,
      heading: "What is a practical nurse salary in Finland in 2026?",
      lead,
      dateModified: band.dateModified,
      rows: [
        { label: "Hourly TES scale", value: `${hourlyRange(band)} · private social services, Other Finland` },
        { label: "Lowest published row", value: `${rowName(band.min)} · ${formatEuroAmount(band.min.wage.amount)}/h` },
        { label: "Highest published row", value: `${rowName(band.max)} · ${formatEuroAmount(band.max.wage.amount)}/h` },
        { label: "Monthly TES amount", value: "Not published on these rows" },
        {
          label: "37.5-hour gross estimate",
          value: `${formatEuroAmount(estimate.monthly)}/month at the lowest hourly rate, via the calculator. Not a TES monthly figure.`,
        },
        ...(market ? [{ label: "Market context", value: market }] : []),
        { label: "Not this table", value: "Capital region (Helsinki, Espoo, Kauniainen, Vantaa) and public-sector SOTE pay" },
        { label: "Net pay", value: "Not estimated. Gross scale only." },
      ],
      note: "These hourly rows are gross TES minima for private social services in Other Finland. They are not capital-region pay, public-sector SOTE pay, or a personal net salary.",
      links: [
        {
          href: calculatorHref(band.min.wage.amount),
          label: `Calculate monthly gross for ${formatEuroAmount(band.min.wage.amount)}/h`,
        },
        {
          href: "/wages/care-assistant-salary-finland",
          label: "Care assistant pay is a different classification",
        },
      ],
    },
    [
      { question: "Is the practical nurse salary figure net pay?", answer: NET_PAY_NOTE },
      {
        question: "Does the table include a monthly practical nurse salary?",
        answer: estimateSentence,
      },
    ]
  );
}

export function salaryDirectAnswer(occupationId: string): DirectAnswerModel | null {
  if (!PRIORITY_OCCUPATIONS.has(occupationId)) return null;
  const band = bandFor(occupationId);
  if (!band) return null;
  if (occupationId === "cleaner") return cleanerAnswer(band);
  if (occupationId === "restaurant-worker") return restaurantAnswer(band);
  if (occupationId === "practical-nurse") return nurseAnswer(band);
  return null;
}

export function prioritySeo(occupationId: string) {
  const answer = salaryDirectAnswer(occupationId);
  if (!answer) return null;
  return { title: answer.title, description: answer.description };
}

export function studentJobsAnswer(): DirectAnswerModel | null {
  const cleaning = bandFor("cleaner");
  const restaurant = bandFor("restaurant-worker");
  if (!cleaning || !restaurant) return null;
  const cleaningMonthly = monthlyRange(cleaning);
  const restaurantMonthly = monthlyRange(restaurant);
  const partTime = grossFromHourly(restaurant.min.wage.amount, 20);
  const partTimeSentence = `${formatEuroAmount(restaurant.min.wage.amount)}/h at 20 hours a week is ${formatEuroAmount(partTime.monthly)} gross a month in the calculator, before tax and shift supplements.`;
  const lead = `Student jobs in Finland use the same gross collective-agreement floors as other workers. Cleaning, from ${cleaning.fromLabel}, is ${hourlyRange(cleaning)}${cleaningMonthly ? ` (${cleaningMonthly})` : ""}. Restaurant work, from ${restaurant.fromLabel}, is ${hourlyRange(restaurant)}${restaurantMonthly ? ` (${restaurantMonthly})` : ""}. During term time a student residence permit allows an average of 30 hours a week. Official holiday periods are not limited to that average, and mandatory practical training is exempt. ${partTimeSentence}`;
  const hoursAnswer =
    "Under the Aliens Act, a student residence permit allows an average of 30 hours a week during term time. Official holiday periods are not capped at that average, and mandatory degree practical training is exempt. Pay cannot be set below the collective agreement because the worker is a student.";

  return withSharedFaqs(
    {
      title: `Student Jobs in Finland 2026: Pay from ${formatEuroAmount(cleaning.min.wage.amount)}/h`,
      description: `Cleaning from ${formatEuroAmount(cleaning.min.wage.amount)}/h${cleaning.min.wage.monthly_amount ? ` (${formatEuroAmount(cleaning.min.wage.monthly_amount)}/month)` : ""} and restaurants from ${formatEuroAmount(restaurant.min.wage.amount)}/h${restaurant.min.wage.monthly_amount ? ` (${formatEuroAmount(restaurant.min.wage.monthly_amount)}/month)` : ""}. Student term-time work averages up to 30 hours/week. Gross TES pay, not net.`,
      heading: "How much do student jobs pay in Finland in 2026?",
      lead,
      dateModified: [cleaning.dateModified, restaurant.dateModified].filter(Boolean).sort().at(-1),
      rows: [
        {
          label: "Cleaning TES",
          value: `${hourlyRange(cleaning)}${cleaningMonthly ? ` · ${cleaningMonthly}` : ""} · from ${cleaning.fromLabel}`,
        },
        {
          label: "Restaurant TES",
          value: `${hourlyRange(restaurant)}${restaurantMonthly ? ` · ${restaurantMonthly}` : ""} · from ${restaurant.fromLabel}`,
        },
        { label: "Term-time hours", value: "Average of 30 hours/week on a student residence permit" },
        { label: "Official holidays", value: "The 30-hour average does not apply. Practical training is exempt." },
        { label: "20-hour example", value: partTimeSentence },
        { label: "Student discount on the minimum", value: "None. The TES floor is the same as for other workers." },
        { label: "Net pay", value: "Not estimated. Gross scale only." },
      ],
      note: NET_PAY_NOTE,
      links: [
        {
          href: calculatorHref(restaurant.min.wage.amount, "20"),
          label: `Calculate ${formatEuroAmount(restaurant.min.wage.amount)}/h at 20 hours`,
        },
        { href: "/wages/cleaner-salary-finland", label: "Cleaner salary scale" },
        { href: "/wages/restaurant-worker-salary-finland", label: "Restaurant worker salary scale" },
        { href: "/students/part-time-work-rules", label: "30-hour student work rule" },
      ],
    },
    [
      { question: "How many hours can an international student work in Finland?", answer: hoursAnswer },
      { question: "Is student job pay net, or lower than the TES minimum?", answer: `${NET_PAY_NOTE} The collective-agreement floor is the same for students and other workers.` },
    ]
  );
}

function example(input: {
  label: string;
  detail: string;
  hourly: number;
  hours: string;
  sourceHref: string;
  sourceLabel: string;
}): CalculatorExample {
  const hours = Number(input.hours);
  const gross = grossFromHourly(input.hourly, hours);
  return {
    label: input.label,
    detail: input.detail,
    hourly: input.hourly.toFixed(2),
    hours: input.hours,
    hourlyLabel: `${formatEuroAmount(input.hourly)}/h`,
    monthlyLabel: `${formatEuroAmount(gross.monthly)}/month`,
    weeklyLabel: `${formatEuroAmount(gross.weekly)}/week`,
    annualLabel: `${formatEuroAmount(gross.annual)}/year`,
    calculatorHref: calculatorHref(input.hourly, input.hours),
    sourceHref: input.sourceHref,
    sourceLabel: input.sourceLabel,
  };
}

export function calculatorExamples(): CalculatorExample[] {
  const cleaning = bandFor("cleaner");
  const restaurant = bandFor("restaurant-worker");
  const nurse = bandFor("practical-nurse");
  const examples: CalculatorExample[] = [];
  const grade2 = cleaning?.records.find((record) => record.classification?.grade === "Grade 2");

  if (grade2) {
    examples.push(
      example({
        label: "Cleaner grade 2",
        detail: "Property Services TES hourly scale at full-time 37.5 hours",
        hourly: grade2.wage.amount,
        hours: "37.5",
        sourceHref: "/wages/cleaner-salary-finland",
        sourceLabel: "Cleaner salary guide",
      })
    );
  }
  if (restaurant) {
    examples.push(
      example({
        label: "Restaurant pay group 1, 0–2 years",
        detail: "Hospitality TES lowest published row at full-time 37.5 hours",
        hourly: restaurant.min.wage.amount,
        hours: "37.5",
        sourceHref: "/wages/restaurant-worker-salary-finland",
        sourceLabel: "Restaurant worker salary guide",
      })
    );
    examples.push(
      example({
        label: "Student restaurant job, 20 hours",
        detail: "Same hospitality minimum, modelled as a part-time week",
        hourly: restaurant.min.wage.amount,
        hours: "20",
        sourceHref: "/students/student-jobs-finland",
        sourceLabel: "Student jobs guide",
      })
    );
  }
  if (nurse) {
    examples.push(
      example({
        label: "Lowest private social services row",
        detail: "Other Finland table only. A job title does not select this class.",
        hourly: nurse.min.wage.amount,
        hours: "37.5",
        sourceHref: "/wages/practical-nurse-salary-finland",
        sourceLabel: "Practical nurse salary guide",
      })
    );
  }
  return examples;
}

export function calculatorPageCopy() {
  const featured = calculatorExamples()[0];
  const title = "Salary Calculator Finland 2026: Hourly to Monthly Gross";
  const description = featured
    ? `${featured.hourlyLabel} at ${featured.hours} hours is ${featured.monthlyLabel.replace("/month", "")} gross a month (hourly × hours × 52 ÷ 12). Tax and shift supplements are not included.`
    : "Convert a Finnish hourly wage into weekly, monthly, and annual gross pay. Uses hourly × hours × 52 ÷ 12. Tax and shift supplements are not included.";
  const intro = featured
    ? `Monthly gross is the hourly wage × weekly hours × 52 ÷ 12. ${featured.label} at ${featured.hourlyLabel} and ${featured.hours} hours a week is ${featured.monthlyLabel.replace("/month", "")} gross a month, ${featured.weeklyLabel.replace("/week", "")} a week, and ${featured.annualLabel.replace("/year", "")} a year. The result is gross pay before tax, pension, and collective-agreement supplements.`
    : "Monthly gross is the hourly wage × weekly hours × 52 ÷ 12. The result is gross pay before tax, pension, and collective-agreement supplements.";
  const faqs: AnswerFaq[] = [
    {
      question: "How do I convert an hourly wage to monthly pay in Finland?",
      answer: featured
        ? `Multiply the gross hourly wage by weekly hours, multiply by 52, then divide by 12. ${featured.hourlyLabel} at ${featured.hours} hours a week is ${featured.monthlyLabel.replace("/month", "")} gross a month. A monthly amount printed in a collective agreement can use a different divisor, so this is a mathematical estimate, not a TES monthly column.`
        : "Multiply the gross hourly wage by weekly hours, multiply by 52, then divide by 12.",
    },
    {
      question: "What weekly hours should I use in the Finland salary calculator?",
      answer:
        "Full-time office and service work in Finland is often 37.5 hours a week. Some industrial and logistics schedules use 38.25 or 40 hours. A student term-time job is often entered as 20 hours, or 30 hours when modelling the residence-permit average. The 30-hour student rule is an average, not a requirement to work 30 hours every week.",
    },
    {
      question: "Does the Finland salary calculator show net pay?",
      answer: `${NET_PAY_NOTE} Evening, night, Sunday, and overtime supplements are not included.`,
    },
    {
      question: "Which hourly wage should I enter?",
      answer:
        "Use the verified hourly rate for the collective-agreement grade that matches the work. A job title alone does not select the grade. The examples on this page use the current cleaner grade 2 rate, the lowest hospitality pay-group row, a 20-hour student week, and the lowest published private social services row for Other Finland.",
    },
  ];
  return { title, description, intro, faqs, featured };
}
