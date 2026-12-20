import { createFileRoute } from "@tanstack/react-router";
import {
  FractionProgressPage,
  type FractionProgressConfig,
} from "@/components/FractionProgressPage";
import {
  FRACTION_ADDITION_MOMENTS,
  FRACTION_ADDITION_PRESETS,
  fractionAdditionProgressPageSize,
  makeFractionAdditionProgressTasks,
} from "@/lib/fraction-addition-progress";

export const Route = createFileRoute("/brakaddition-nivaer")({
  head: () => ({
    meta: [
      { title: "Nivåbaserad bråkaddition – Räknebladet" },
      {
        name: "description",
        content: "Skapa arbetsblad och facit för nivåbaserad addition av bråk.",
      },
    ],
  }),
  component: FractionAdditionProgressPage,
});

const config: FractionProgressConfig = {
  operation: "add",
  title: "Nivåbaserad bråkaddition",
  prefix: "A",
  lastMoment: 48,
  moments: FRACTION_ADDITION_MOMENTS,
  presets: FRACTION_ADDITION_PRESETS,
  generate: makeFractionAdditionProgressTasks,
  pageSize: fractionAdditionProgressPageSize,
  filename: "brakaddition-nivaer",
};

function FractionAdditionProgressPage() {
  return <FractionProgressPage config={config} />;
}
