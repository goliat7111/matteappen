import { createFileRoute } from "@tanstack/react-router";
import { AddSubPage } from "@/components/AddSubPage";
import { TeacherBadge } from "@/components/TeacherBadge";

export const Route = createFileRoute("/subtraktion")({
  validateSearch: (search: Record<string, unknown>): { exercise?: "fractions" | undefined } => ({
    exercise: search["exercise"] === "fractions" ? "fractions" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Subtraktion – Matteappen" },
      {
        name: "description",
        content:
          "Skapa subtraktionsblad med talkamrater, uppställning eller 100 tal på sex minuter – med facit på A4.",
      },
      { property: "og:title", content: "Subtraktion – Matteappen" },
      {
        property: "og:description",
        content: "Utskriftsklara subtraktionsuppställningar och 100-talstest med facit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SubtractionPage,
});

function SubtractionPage() {
  const { exercise } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AddSubPage
      op="sub"
      initialExercise={exercise}
      clearInitialExercise={() => {
        if (exercise) void navigate({ to: "/subtraktion", search: {}, replace: true });
      }}
      headerBadge={<TeacherBadge />}
    />
  );
}
