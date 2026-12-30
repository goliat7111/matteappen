import { createFileRoute } from "@tanstack/react-router";
import { AddSubPage } from "@/components/AddSubPage";
import teacherBadge from "@/assets/magnus-lararmarke.svg.asset.json";

export const Route = createFileRoute("/addition")({
  validateSearch: (search: Record<string, unknown>): { exercise?: "fractions" | undefined } => ({
    exercise: search["exercise"] === "fractions" ? "fractions" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Addition – Matteappen" },
      {
        name: "description",
        content:
          "Skapa additionsblad med uppställning eller 100 tal på sex minuter – med facit på A4.",
      },
      { property: "og:title", content: "Addition – Matteappen" },
      {
        property: "og:description",
        content: "Utskriftsklara additionsuppställningar och 100-talstest med facit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdditionPage,
});

function AdditionPage() {
  const { exercise } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="relative">
      <div className="no-print pointer-events-none absolute inset-x-0 top-3 z-10 mx-auto flex max-w-6xl justify-end px-6">
        <img
          src={teacherBadge.url}
          alt="Magnus Larssons lärarmärke"
          width={60}
          height={82}
          fetchPriority="high"
          className="h-[68px] w-[50px] object-contain sm:h-[82px] sm:w-[60px]"
        />
      </div>
      <AddSubPage
        op="add"
        initialExercise={exercise}
        clearInitialExercise={() => {
          if (exercise) void navigate({ to: "/addition", search: {}, replace: true });
        }}
      />
    </div>
  );
}
