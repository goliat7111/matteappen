import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Eraser, Maximize, Minimize, Pencil, RotateCcw, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLUES, cluePoints, judgeFigure, type Clue, type FigureRound } from "@/lib/rita-och-gissa";

type Stroke = { clue: Clue; points: string };
export function FigureGuessLive() {
  const [round, setRound] = useState<FigureRound>({ player: 1, clue: 1, points: null });
  const [history, setHistory] = useState<FigureRound[]>([]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [selected, setSelected] = useState<Clue>(1);
  const [full, setFull] = useState(false);
  const drawing = useRef<number | null>(null);
  useEffect(() => {
    function exit() {
      if (!document.fullscreenElement) setFull(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setFull(false);
    }
    document.addEventListener("fullscreenchange", exit);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", exit);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  function toggleFull() {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  function point(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return `${Math.max(0, Math.min(800, ((event.clientX - box.left) * 800) / box.width))},${Math.max(0, Math.min(400, ((event.clientY - box.top) * 400) / box.height))}`;
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    if (round.points !== null || selected !== round.clue || drawing.current !== null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = event.pointerId;
    const firstPoint = point(event);
    setStrokes((current) => [...current, { clue: selected, points: firstPoint }]);
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (drawing.current !== event.pointerId) return;
    const next = point(event);
    setStrokes((current) =>
      current.map((stroke, index) =>
        index === current.length - 1 ? { ...stroke, points: `${stroke.points} ${next}` } : stroke,
      ),
    );
  }
  function judge(correct: boolean) {
    drawing.current = null;
    const next = judgeFigure(round, correct);
    setRound(next);
    setSelected(next.clue);
  }
  function nextRound() {
    setHistory((current) => [...current, round]);
    setRound({ player: round.player === 1 ? 2 : 1, clue: 1, points: null });
    setSelected(1);
    setStrokes([]);
    drawing.current = null;
  }
  function undo() {
    if (round.points !== null) {
      setRound({ ...round, points: null });
      return;
    }
    if (round.clue > 1) {
      const clue = CLUES[round.clue - 2];
      if (!clue) return;
      setRound({ ...round, clue });
      setSelected(clue);
    }
  }
  return (
    <section
      data-figure-live
      data-full={full}
      className={full ? "fixed inset-0 z-50 overflow-auto bg-background p-4 sm:p-8" : "w-full"}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => {
            if (window.confirm("Vill ni börja om och ta bort alla poäng och teckningar?")) {
              setHistory([]);
              setRound({ player: 1, clue: 1, points: null });
              setSelected(1);
              setStrokes([]);
            }
          }}
        >
          <RotateCcw />
          Börja om
        </Button>
        <Button
          variant="outline"
          disabled={round.clue === 1 && round.points === null}
          onClick={undo}
        >
          <Undo2 />
          Ångra bedömning
        </Button>
        <Button className="mode-toggle-button ml-auto" onClick={toggleFull}>
          {full ? <Minimize /> : <Maximize />}
          {full ? "Stäng helskärm" : "Helskärm för smartboard"}
        </Button>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-3">
        {([1, 2] as const).map((player) => (
          <div
            key={player}
            className={`border-b-4 p-3 ${round.player === player ? "border-primary bg-primary/10" : "border-border bg-muted/40"}`}
          >
            <p className="font-semibold">
              Spelare {player}
              {round.player === player ? " · gissar" : " · ger ledtrådar"}
            </p>
            <p className="text-3xl font-bold tabular-nums" data-player-score={player}>
              {[...history, round]
                .filter((item) => item.player === player)
                .reduce((sum, item) => sum + (item.points ?? 0), 0)}{" "}
              <span className="text-base font-normal">poäng</span>
            </p>
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2" aria-live="polite">
        <h3 className="font-display text-2xl font-semibold">
          Omgång {history.length + 1} · Ledtråd {round.clue}
        </h3>
        <p className="text-lg font-semibold text-primary">
          {round.points === null
            ? `Rätt gissning ger ${cluePoints(round.clue)} poäng`
            : round.points > 0
              ? `Rätt gissning! ${round.points} poäng`
              : "Ingen rätt gissning · 0 poäng"}
        </p>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Teckningar" className="flex flex-wrap gap-2">
          {CLUES.map((clue) => (
            <Button
              key={clue}
              variant={selected === clue ? "default" : "outline"}
              aria-pressed={selected === clue}
              disabled={clue > round.clue}
              onClick={() => setSelected(clue)}
            >
              <Pencil />
              Ledtråd {clue}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          size="icon"
          title="Ångra senaste strecket"
          aria-label="Ångra senaste strecket"
          disabled={
            !strokes.some((stroke) => stroke.clue === selected) ||
            round.points !== null ||
            selected !== round.clue
          }
          onClick={() =>
            setStrokes((current) => {
              const index = current.reduce(
                (last, stroke, i) => (stroke.clue === selected ? i : last),
                -1,
              );
              return current.filter((_, i) => i !== index);
            })
          }
        >
          <Undo2 />
        </Button>
        <Button
          variant="outline"
          size="icon"
          title="Sudda denna teckning"
          aria-label="Sudda denna teckning"
          disabled={
            !strokes.some((stroke) => stroke.clue === selected) ||
            round.points !== null ||
            selected !== round.clue
          }
          onClick={() =>
            setStrokes((current) => current.filter((stroke) => stroke.clue !== selected))
          }
        >
          <Eraser />
        </Button>
      </div>
      <svg
        viewBox="0 0 800 400"
        aria-label={`Rityta för ledtråd ${selected}`}
        role="img"
        className="block aspect-[2/1] w-full touch-none rounded-lg border-2 border-border bg-card text-foreground"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={() => {
          drawing.current = null;
        }}
        onPointerCancel={() => {
          drawing.current = null;
        }}
      >
        {strokes
          .filter((stroke) => stroke.clue === selected)
          .map((stroke, index) => (
            <polyline
              key={index}
              points={stroke.points}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
      </svg>
      <div className="mt-4 flex flex-wrap gap-3">
        {round.points === null ? (
          <>
            <Button
              className="h-14 flex-1 text-lg"
              disabled={selected !== round.clue}
              onClick={() => judge(true)}
            >
              <Check />
              Rätt gissning
            </Button>
            <Button
              variant="outline"
              className="h-14 flex-1 text-lg"
              disabled={selected !== round.clue}
              onClick={() => judge(false)}
            >
              <X />
              {round.clue === 6 ? "Ingen rätt gissning" : "Nästa ledtråd"}
            </Button>
          </>
        ) : (
          <Button className="h-14 w-full text-lg" onClick={nextRound}>
            Nästa omgång · byt roller
          </Button>
        )}
      </div>
      {history.length > 0 && (
        <div className="mt-6 border-t pt-4">
          <h3 className="mb-2 font-semibold">Avslutade omgångar</h3>
          <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {history.map((item, index) => (
              <li key={index}>
                Omgång {index + 1}: Spelare {item.player} · {item.points} poäng
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
