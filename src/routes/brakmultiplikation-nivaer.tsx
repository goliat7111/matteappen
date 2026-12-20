import { createFileRoute } from "@tanstack/react-router";
import {
  FractionProgressPage,
  type FractionProgressConfig,
} from "@/components/FractionProgressPage";
import {
  FRACTION_MULTIPLICATION_MOMENTS,
  FRACTION_MULTIPLICATION_PRESETS,
  fractionMultiplicationProgressPageSize,
  makeFractionMultiplicationProgressTasks,
} from "@/lib/fraction-multiplication-progress";

export const Route = createFileRoute("/brakmultiplikation-nivaer")({
  head: () => ({
    meta: [
      { title: "Nivåbaserad bråkmultiplikation – Räknebladet" },
      {
        name: "description",
        content: "Skapa arbetsblad och facit för nivåbaserad multiplikation av bråk.",
      },
    ],
  }),
  component: FractionMultiplicationProgressPage,
});

const config: FractionProgressConfig = {
  operation: "mul",
  title: "Nivåbaserad bråkmultiplikation",
  prefix: "M",
  lastMoment: 50,
  moments: FRACTION_MULTIPLICATION_MOMENTS,
  presets: FRACTION_MULTIPLICATION_PRESETS,
  generate: makeFractionMultiplicationProgressTasks,
  pageSize: fractionMultiplicationProgressPageSize,
  filename: "brakmultiplikation-nivaer",
};

function FractionMultiplicationProgressPage() {
  return <FractionProgressPage config={config} />;
}
