import { createFileRoute } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { useState } from "react";
import { GamePicker, GameQuickNavigation, type GameFilter } from "@/components/GamePicker";

export const Route = createFileRoute("/mattespel")({
  head: () => ({
    meta: [
      { title: "Mattespel – Matteappen" },
      {
        name: "description",
        content:
          "Hitta spel efter ämnesområde, med korta beskrivningar och märkning för tavelvisning och utskrift på A4.",
      },
      { property: "og:title", content: "Mattespel – Matteappen" },
      {
        property: "og:description",
        content: "Matematikspel för tavlan och utskrift, sorterade efter vad eleverna tränar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GamesHome,
});
function GamesHome() {
  const [filter, setFilter] = useState<GameFilter>("all");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto grid max-w-6xl gap-5 px-6 py-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
          <TeacherBadge />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold">Mattespel</h1>
            <p className="text-sm text-muted-foreground">
              Spel för tavlan och utskrift · välj efter ämnesområde
            </p>
          </div>
          <GameQuickNavigation filter={filter} onFilterChange={setFilter} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <GamePicker filter={filter} />
      </main>
    </div>
  );
}
