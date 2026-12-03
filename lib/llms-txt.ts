import { activeOccupations, pageSlug } from "@/lib/dataset";
import { calculatorPageCopy, salaryDirectAnswer, studentJobsAnswer } from "@/lib/direct-answers";
import { guides } from "@/lib/guides";
import { jobGuides } from "@/lib/jobs";
import { SITE } from "@/lib/site";
import { studentGuides } from "@/lib/students";

function link(path: string, label: string, note: string) {
  return `- [${label}](${SITE.url}${path}): ${note}`;
}

export function buildLlmsTxt() {
  const cleaner = salaryDirectAnswer("cleaner");
  const restaurant = salaryDirectAnswer("restaurant-worker");
  const nurse = salaryDirectAnswer("practical-nurse");
  const students = studentJobsAnswer();
  const calculator = calculatorPageCopy();

  const salaryLines = [
    cleaner
      ? link("/wages/cleaner-salary-finland", "Cleaner salary in Finland", cleaner.description)
      : null,
    restaurant
      ? link(
          "/wages/restaurant-worker-salary-finland",
          "Restaurant worker salary in Finland",
          restaurant.description
        )
      : null,
    nurse
      ? link(
          "/wages/practical-nurse-salary-finland",
          "Practical nurse salary in Finland",
          nurse.description
        )
      : null,
  ].filter(Boolean);

  const studentLines = studentGuides.map((guide) =>
    link(
      `/students/${guide.slug}`,
      guide.title,
      guide.slug === "student-jobs-finland" && students ? students.description : guide.description
    )
  );

  const occupationLines = activeOccupations().map((occupation) => {
    const answer = salaryDirectAnswer(occupation.id);
    return link(
      `/wages/${pageSlug(occupation)}`,
      `${occupation.name} salary in Finland`,
      answer?.description || "Verified collective-agreement wage page. If a figure is missing, it is not yet verified."
    );
  });

  const sections = [
    "# Labour Finland",
    "",
    `> ${SITE.description}`,
    "",
    SITE.independence,
    "",
    `Canonical host: ${SITE.url}. Finland has no single statutory minimum wage. Pay floors come from collective agreements (työehtosopimus, TES). Amounts on the salary and student-job pages are gross unless a line says they are Statistics Finland earnings. Do not convert them into net pay, and do not treat a missing figure as zero.`,
    "",
    "## Salary guides",
    "",
    ...salaryLines,
    "",
    "## Student job guides",
    "",
    ...studentLines,
    "",
    "## Wage calculator",
    "",
    link("/calculator", "Finland salary calculator", calculator.description),
    "",
    "Monthly gross on the calculator is hourly wage × weekly hours × 52 ÷ 12. That estimate can differ from a monthly amount printed in a collective agreement.",
    "",
    "## Working in Finland",
    "",
    ...guides.map((guide) => link(`/working-in-finland/${guide.slug}`, guide.title, guide.description)),
    "",
    "## Job guides",
    "",
    ...jobGuides.map((guide) => link(`/jobs/${guide.slug}`, guide.title, guide.description)),
    "",
    "## Occupation wage pages",
    "",
    ...occupationLines,
    "",
    "## About this site",
    "",
    link("/methodology", "Methodology", "How wage figures are sourced, dated, and verified."),
    link("/about", "About", SITE.independence),
    link("/disclaimer", "Disclaimer", "General information, not legal, tax, or employment advice."),
    link("/wages", "Wage directory", "All occupation wage pages."),
    "",
  ];

  return sections.join("\n");
}
