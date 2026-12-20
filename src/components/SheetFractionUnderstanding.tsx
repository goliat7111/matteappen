import { SheetHeader } from "@/components/SheetHeader";
import {
  FRACTION_UNDERSTANDING_PAGE_SIZE,
  type FractionUnderstandingTask,
  type HalfFigure,
} from "@/lib/fraction-understanding";
import type { ExtraFractionTask } from "@/lib/fraction-understanding-extra";

const LETTERS = ["A", "B", "C"];

function ExtraTaskContent({ task, answers }: { task: ExtraFractionTask; answers: boolean }) {
  return (
    <>
      <p>{task.question}</p>
      {task.kind === "bar" && (
        <svg
          viewBox="0 0 200 60"
          className="fraction-understanding-extra-figure"
          role="img"
          aria-label={`Rektangel delad i ${task.denominator} lika delar`}
        >
          {answers && (
            <rect
              x="10"
              y="12"
              width={(180 * task.numerator) / task.denominator}
              height="36"
              fill="#bbb"
            />
          )}
          <rect x="10" y="12" width="180" height="36" fill="none" stroke="black" strokeWidth="2" />
          {Array.from({ length: task.denominator - 1 }, (_, index) => {
            const x = 10 + (180 * (index + 1)) / task.denominator;
            return (
              <line key={index} x1={x} y1="12" x2={x} y2="48" stroke="black" strokeWidth="2" />
            );
          })}
        </svg>
      )}
      {task.kind === "numberline" && (
        <svg
          viewBox="0 0 200 60"
          className="fraction-understanding-extra-figure"
          role="img"
          aria-label={`Tallinje från ${task.start} till ${task.end} med ${task.denominator} lika delar mellan heltalen`}
        >
          <line x1="10" y1="26" x2="190" y2="26" stroke="black" strokeWidth="1.5" />
          {Array.from({ length: (task.end - task.start) * task.denominator + 1 }, (_, index) => {
            const x = 10 + (180 * index) / ((task.end - task.start) * task.denominator);
            const integer = index % task.denominator === 0;
            return (
              <g key={index}>
                <line
                  x1={x}
                  y1="21"
                  x2={x}
                  y2={integer ? 33 : 30}
                  stroke="black"
                  strokeWidth="1.5"
                />
                {integer && (
                  <text x={x} y="45" textAnchor="middle" fontSize="9">
                    {task.start + index / task.denominator}
                  </text>
                )}
              </g>
            );
          })}
          {answers && (
            <circle
              cx={
                10 +
                (180 * (task.numerator / task.denominator - task.start)) / (task.end - task.start)
              }
              cy="26"
              r="4"
              fill="#b91c1c"
            />
          )}
        </svg>
      )}
      {answers && <p className="fraction-understanding-answer">{task.answer}</p>}
    </>
  );
}

function DivisionFigure({
  task,
  answers,
}: {
  task: Extract<FractionUnderstandingTask, { variant: number }>;
  answers: boolean;
}) {
  if (task.moment === "B01") {
    const radius = 19 + task.variant * 2;
    return (
      <svg
        viewBox="0 0 100 60"
        className="fraction-understanding-figure"
        role="img"
        aria-label="Cirkel"
      >
        <circle cx="50" cy="30" r={radius} fill="white" stroke="black" strokeWidth="1.5" />
        {answers && (
          <line
            x1={50 - radius}
            y1="30"
            x2={50 + radius}
            y2="30"
            stroke="#b91c1c"
            strokeWidth="1.5"
          />
        )}
      </svg>
    );
  }
  const width = [80, 68, 54][task.variant]!;
  const height = [40, 46, 50][task.variant]!;
  const x = (100 - width) / 2;
  const y = (60 - height) / 2;
  return (
    <svg
      viewBox="0 0 100 60"
      className="fraction-understanding-figure"
      role="img"
      aria-label="Rektangel"
    >
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="white"
        stroke="black"
        strokeWidth="1.5"
      />
      {answers && task.moment === "B02" && (
        <g stroke="#b91c1c" strokeWidth="1.5">
          <line x1={x + width / 2} y1={y} x2={x + width / 2} y2={y + height} />
          <line x1={x} y1={y + height / 2} x2={x + width} y2={y + height / 2} />
        </g>
      )}
      {answers && task.moment === "B03" && (
        <>
          <rect x={x} y={y} width={width / 3} height={height} fill="#bbb" />
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill="none"
            stroke="black"
            strokeWidth="1.5"
          />
          {[1, 2].map((part) => (
            <line
              key={part}
              x1={x + (width * part) / 3}
              y1={y}
              x2={x + (width * part) / 3}
              y2={y + height}
              stroke="#b91c1c"
              strokeWidth="1.5"
            />
          ))}
        </>
      )}
    </svg>
  );
}

function HalfOption({ figure, letter }: { figure: HalfFigure; letter: string }) {
  const position =
    figure.split === 0.5
      ? "i mitten"
      : figure.split < 0.5
        ? "till vänster om mitten"
        : "till höger om mitten";
  const x = 5 + 50 * figure.split;
  const halfChord = Math.sqrt(25 ** 2 - (x - 30) ** 2);
  return (
    <div className="fraction-understanding-option">
      <svg
        viewBox="0 0 60 60"
        role="img"
        aria-label={`${letter}: ${figure.shape === "circle" ? "cirkel" : "rektangel"} med ett lodrätt streck ${position}`}
      >
        {figure.shape === "circle" ? (
          <>
            <circle cx="30" cy="30" r="25" fill="white" stroke="black" strokeWidth="2" />
            <line
              x1={x}
              y1={30 - halfChord}
              x2={x}
              y2={30 + halfChord}
              stroke="black"
              strokeWidth="2"
            />
          </>
        ) : (
          <>
            <rect x="3" y="8" width="54" height="44" fill="white" stroke="black" strokeWidth="2" />
            <line
              x1={3 + 54 * figure.split}
              y1="8"
              x2={3 + 54 * figure.split}
              y2="52"
              stroke="black"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
      <span>{letter}</span>
    </div>
  );
}

function TaskContent({ task, answers }: { task: FractionUnderstandingTask; answers: boolean }) {
  if ("kind" in task) return <ExtraTaskContent task={task} answers={answers} />;
  if ("variant" in task) {
    const instruction = {
      B01: "Dela cirkeln i två lika stora delar.",
      B02: "Dela rektangeln i fyra lika stora delar.",
      B03: "Dela rektangeln i tre lika stora delar. Färglägg en tredjedel.",
    }[task.moment];
    return (
      <>
        <p>{instruction}</p>
        <DivisionFigure task={task} answers={answers} />
      </>
    );
  }
  if (task.moment === "B04") {
    const correct = task.figures.flatMap((figure, index) =>
      figure.split === 0.5 ? [LETTERS[index]] : [],
    );
    return (
      <>
        <p>Ringa in figurerna som är delade i två lika stora delar.</p>
        <div className="fraction-understanding-options">
          {task.figures.map((figure, index) => (
            <HalfOption key={index} figure={figure} letter={LETTERS[index]!} />
          ))}
        </div>
        {answers && <p className="fraction-understanding-answer">Svar: {correct.join(", ")}</p>}
      </>
    );
  }
  const answer = task.total / task.denominator;
  return (
    <>
      <p>Ringa in {task.denominator === 2 ? "hälften" : "en fjärdedel"} av prickarna.</p>
      <svg
        viewBox="0 0 100 52"
        className="fraction-understanding-dots"
        role="img"
        aria-label={`${task.total} prickar${answers ? `, ${answer} markerade` : ""}`}
      >
        {Array.from({ length: task.total }, (_, index) => (
          <circle
            key={index}
            cx={14 + (index % 5) * 18}
            cy={8 + Math.floor(index / 5) * 12}
            r="4"
            fill={answers && index < answer ? "#bbb" : "white"}
            stroke="black"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <p>
        {task.denominator === 2 ? "Hälften" : "En fjärdedel"} av {task.total} ={" "}
        {answers ? <strong className="fraction-understanding-answer">{answer}</strong> : "________"}
      </p>
    </>
  );
}

export function SheetFractionUnderstanding({
  tasks,
  page,
  pageCount,
  answers,
  pageSize = FRACTION_UNDERSTANDING_PAGE_SIZE,
}: {
  tasks: FractionUnderstandingTask[];
  page: number;
  pageCount: number;
  answers: boolean;
  pageSize?: number;
}) {
  return (
    <div className="a4-page fraction-understanding-page" data-sheet={answers ? "key" : "student"}>
      <SheetHeader
        title={answers ? "Bråkförståelse – facit" : "Bråkförståelse"}
        subtitle={`B01–B35 · Sida ${page + 1} av ${pageCount}`}
        score={answers ? "" : `/\u00a0${tasks.length}`}
      />
      <p className="fraction-understanding-note">
        {answers
          ? "Markeringarna visar exempel. Flera lösningar kan vara rätt."
          : "Läs varje uppgift och visa hur du tänker."}
      </p>
      <div
        className={`fraction-understanding-grid${pageSize === 6 ? " fraction-understanding-grid--expanded" : ""}`}
      >
        {tasks.map((task, index) => (
          <div className="fraction-understanding-task" key={index} data-moment={task.moment}>
            <div className="fraction-understanding-task-heading">
              <strong>{page * pageSize + index + 1}.</strong>
              <span>{task.moment}</span>
            </div>
            <TaskContent task={task} answers={answers} />
          </div>
        ))}
      </div>
    </div>
  );
}
