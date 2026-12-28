import type { MissingAddendWorksheetTask } from "@/lib/addition-worksheets";
import { SheetHeader } from "./SheetHeader";

export function SheetMissingAddend({
  tasks,
  answers,
}: {
  tasks: readonly MissingAddendWorksheetTask[];
  answers: boolean;
}) {
  return (
    <div className="a4-page missing-addend-page">
      <SheetHeader
        title={answers ? "Addition – Facit" : "Addition"}
        subtitle="Moment 6 · Komplettera till 20"
        score={`av ${tasks.length}`}
      />
      <p className="missing-addend-instruction">Bestäm talet som saknas (x).</p>
      <div className="missing-addend-grid">
        {tasks.map((task, index) => (
          <section className="missing-addend-task" aria-label={`Uppgift ${index + 1}`} key={index}>
            <span className="missing-addend-number">{index + 1}.</span>
            <span className="missing-addend-equation">
              {task.unknownFirst ? `x + ${task.known} = 20` : `${task.known} + x = 20`}
            </span>
            <span className="missing-addend-answer">
              {answers ? `x = ${task.answer}` : "x = ______"}
            </span>
          </section>
        ))}
      </div>
    </div>
  );
}
