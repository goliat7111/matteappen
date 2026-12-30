import { createFileRoute } from "@tanstack/react-router";
import { AddSubPage } from "@/components/AddSubPage";
import { TeacherBadge } from "@/components/TeacherBadge";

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
    <AddSubPage
      op="add"
      initialExercise={exercise}
      clearInitialExercise={() => {
        if (exercise) void navigate({ to: "/addition", search: {}, replace: true });
      }}
      headerBadge={<TeacherBadge />}
    />
  );
}
