import { createFileRoute } from "@tanstack/react-router";
import {
  FractionProgressPage,
  type FractionProgressConfig,
} from "@/components/FractionProgressPage";
import {
  FRACTION_DIVISION_MOMENTS,
  FRACTION_DIVISION_PRESETS,
  fractionDivisionProgressPageSize,
  makeFractionDivisionProgressTasks,
} from "@/lib/fraction-division-progress";

export const Route = createFileRoute("/brakdivision-nivaer")({
  head: () => ({
    meta: [
      { title: "Nivåbaserad bråkdivision – Räknebladet" },
      {
        name: "description",
        content: "Skapa arbetsblad och facit för nivåbaserad division av bråk.",
      },
    ],
  }),
  component: FractionDivisionProgressPage,
});

const config: FractionProgressConfig = {
  operation: "div",
  title: "Nivåbaserad bråkdivision",
  prefix: "D",
  lastMoment: 60,
  moments: FRACTION_DIVISION_MOMENTS,
  presets: FRACTION_DIVISION_PRESETS,
  generate: makeFractionDivisionProgressTasks,
  pageSize: fractionDivisionProgressPageSize,
  filename: "brakdivision-nivaer",
};

function FractionDivisionProgressPage() {
  return <FractionProgressPage config={config} />;
}
