import { createFileRoute } from "@tanstack/react-router";
import {
  FractionProgressPage,
  type FractionProgressConfig,
} from "@/components/FractionProgressPage";
import {
  FRACTION_SUBTRACTION_MOMENTS,
  FRACTION_SUBTRACTION_PRESETS,
  fractionSubtractionProgressPageSize,
  makeFractionSubtractionProgressTasks,
} from "@/lib/fraction-subtraction-progress";

export const Route = createFileRoute("/braksubtraktion-nivaer")({
  head: () => ({
    meta: [
      { title: "Nivåbaserad bråksubtraktion – Räknebladet" },
      {
        name: "description",
        content: "Skapa arbetsblad och facit för nivåbaserad subtraktion av bråk.",
      },
    ],
  }),
  component: FractionSubtractionProgressPage,
});

const config: FractionProgressConfig = {
  operation: "sub",
  title: "Nivåbaserad bråksubtraktion",
  prefix: "S",
  lastMoment: 50,
  moments: FRACTION_SUBTRACTION_MOMENTS,
  presets: FRACTION_SUBTRACTION_PRESETS,
  generate: makeFractionSubtractionProgressTasks,
  pageSize: fractionSubtractionProgressPageSize,
  filename: "braksubtraktion-nivaer",
};

function FractionSubtractionProgressPage() {
  return <FractionProgressPage config={config} />;
}
