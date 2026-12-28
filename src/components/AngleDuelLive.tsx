import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Maximize, Minimize, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  angleArcPath,
  angleFromPoint,
  rayEndpoint,
  scoreAngleDuel,
  targetForRound,
  type AngleLevel,
  type Player,
} from "@/lib/vinkelduellen";

const VERTEX = { x: 180, y: 205 };
const RAY_LENGTH = 145;

type Angles = Record<Player, number | null>;
type Locked = Record<Player, boolean>;

const EMPTY_ANGLES: Angles = { 1: null, 2: null };
const EMPTY_LOCKS: Locked = { 1: false, 2: false };

export function AngleDuelLive({ seed, level }: { seed: number; level: AngleLevel }) {
  const [round, setRound] = useState(1);
  const [turn, setTurn] = useState<Player>(1);
  const [angles, setAngles] = useState<Angles>(EMPTY_ANGLES);
  const [locked, setLocked] = useState<Locked>(EMPTY_LOCKS);
  const [scores, setScores] = useState<Record<Player, number>>({ 1: 0, 2: 0 });
  const [full, setFull] = useState(false);
  const activePointer = useRef<number | null>(null);

  const target = targetForRound(seed, level, round);
  const complete = locked[1] && locked[2];
  const firstAngle = angles[1];
  const secondAngle = angles[2];
  const result =
    complete && firstAngle !== null && secondAngle !== null
      ? scoreAngleDuel(target, firstAngle, secondAngle)
      : null;

  useEffect(() => {
    const onFullscreen = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setFull(false);
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("keydown", onEscape);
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

  function canDraw(player: Player) {
    return !complete && turn === player && !locked[player];
  }

  function setAngle(player: Player, angle: number) {
    if (!canDraw(player)) return;
    setAngles((current) => ({ ...current, [player]: angle }));
  }

  function updateFromPointer(event: PointerEvent<SVGSVGElement>, player: Player) {
    if (!canDraw(player)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const point = {
      x: ((event.clientX - box.left) / box.width) * 360,
      y: ((event.clientY - box.top) / box.height) * 230,
    };
    setAngle(player, angleFromPoint(VERTEX, point));
  }

  function startDrawing(event: PointerEvent<SVGSVGElement>, player: Player) {
    if (!canDraw(player)) return;
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event, player);
  }

  function moveDrawing(event: PointerEvent<SVGSVGElement>, player: Player) {
    if (activePointer.current !== event.pointerId) return;
    updateFromPointer(event, player);
  }

  function stopDrawing(event: PointerEvent<SVGSVGElement>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function keyboardDraw(event: KeyboardEvent<SVGSVGElement>, player: Player) {
    if (
      !canDraw(player) ||
      !["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].includes(event.key)
    )
      return;
    event.preventDefault();
    const direction = event.key === "ArrowUp" || event.key === "ArrowRight" ? 1 : -1;
    setAngle(player, Math.max(1, Math.min(179, (angles[player] ?? 45) + direction)));
  }

  function lockAngle(player: Player) {
    const first = angles[1];
    const second = angles[2];
    if (turn !== player || angles[player] === null || locked[player]) return;
    const nextLocked = { ...locked, [player]: true };
    setLocked(nextLocked);
    if (nextLocked[1] && nextLocked[2] && first !== null && second !== null) {
      const outcome = scoreAngleDuel(target, first, second);
      setScores((current) => ({
        1: current[1] + outcome.points[1],
        2: current[2] + outcome.points[2],
      }));
    } else {
      setTurn(player === 1 ? 2 : 1);
    }
  }

  function unlockAngle(player: Player) {
    if (complete || !locked[player]) return;
    setLocked((current) => ({ ...current, [player]: false }));
    setTurn(player);
  }

  function nextRound() {
    if (!complete) return;
    const next = round + 1;
    setRound(next);
    setTurn(next % 2 === 1 ? 1 : 2);
    setAngles(EMPTY_ANGLES);
    setLocked(EMPTY_LOCKS);
  }

  function reset() {
    if (!window.confirm("Vill ni börja om och ta bort alla poäng och vinklar?")) return;
    setRound(1);
    setTurn(1);
    setAngles(EMPTY_ANGLES);
    setLocked(EMPTY_LOCKS);
    setScores({ 1: 0, 2: 0 });
  }

  return (
    <section
      data-angle-duel
      data-full={full}
      className={
        full
          ? "fixed inset-0 z-50 overflow-auto bg-background p-4 sm:p-8"
          : "w-full rounded-lg border bg-card p-4 sm:p-6"
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        <Button variant="outline" onClick={reset}>
          <RotateCcw />
          Börja om
        </Button>
        <Button className="mode-toggle-button ml-auto" onClick={toggleFull}>
          {full ? <Minimize /> : <Maximize />}
          {full ? "Stäng helskärm" : "Helskärm för smartboard"}
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        {([1, 2] as const).map((player) => (
          <div
            key={player}
            className={`rounded-lg border-2 p-3 text-center ${turn === player && !complete ? "border-primary bg-primary/10" : "border-border bg-muted/30"}`}
          >
            <p className="font-semibold">Spelare {player}</p>
            <p
              className={`${full ? "text-4xl" : "text-3xl"} font-bold tabular-nums`}
              data-player-score={player}
            >
              {scores[player]}
            </p>
            <p className="text-sm text-muted-foreground">poäng</p>
          </div>
        ))}
      </div>

      <div className="mb-5 text-center" aria-live="polite">
        <p className="text-lg font-semibold">Omgång {round}</p>
        <p
          className={`${full ? "text-7xl" : "text-5xl"} my-2 font-bold text-primary`}
          data-target-angle={target}
        >
          Mål: {target}°
        </p>
        <p className={full ? "text-2xl" : "text-base"} data-turn={turn}>
          {complete ? "Vinklarna är uppmätta" : `Spelare ${turn}: rita och lås din vinkel`}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {([1, 2] as const).map((player) => {
          const angle = angles[player];
          return (
            <section
              key={player}
              className="rounded-xl border bg-background p-3"
              aria-label={`Spelare ${player}:s vinkel`}
            >
              <div className="mb-2 flex min-h-8 items-center justify-between gap-2">
                <h3 className="font-semibold">Spelare {player}</h3>
                {locked[player] && <span className="text-sm font-semibold text-primary">Låst</span>}
              </div>
              <svg
                data-angle-pad={player}
                viewBox="0 0 360 230"
                className={`aspect-[36/23] w-full touch-none select-none rounded-lg border text-sheet-ink ${canDraw(player) ? "cursor-crosshair bg-card" : "bg-muted/20"}`}
                role="img"
                aria-label={`Rityta för spelare ${player}. Tryck eller dra i den övre halvan. Piltangenterna ändrar vinkeln ett steg.`}
                tabIndex={canDraw(player) ? 0 : -1}
                onPointerDown={(event) => startDrawing(event, player)}
                onPointerMove={(event) => moveDrawing(event, player)}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
                onKeyDown={(event) => keyboardDraw(event, player)}
              >
                <line
                  x1={VERTEX.x}
                  y1={VERTEX.y}
                  x2={335}
                  y2={VERTEX.y}
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {angle !== null && (
                  <>
                    <line
                      x1={VERTEX.x}
                      y1={VERTEX.y}
                      x2={rayEndpoint(VERTEX, RAY_LENGTH, angle).x}
                      y2={rayEndpoint(VERTEX, RAY_LENGTH, angle).y}
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d={angleArcPath(VERTEX, 42, angle)}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                  </>
                )}
                <circle cx={VERTEX.x} cy={VERTEX.y} r="5" fill="currentColor" />
                <text x="18" y="28" fill="currentColor" fontSize="18">
                  {angle === null
                    ? "Tryck eller dra för att rita"
                    : locked[player] || complete
                      ? "Vinkeln är låst"
                      : "Dra för att ändra"}
                </text>
              </svg>
              <div className="mt-3 min-h-24">
                {!locked[player] && !complete && (
                  <Button
                    className="w-full"
                    disabled={turn !== player || angle === null}
                    data-lock-player={player}
                    onClick={() => lockAngle(player)}
                  >
                    Lås spelare {player}:s vinkel
                  </Button>
                )}
                {locked[player] && !complete && (
                  <Button variant="outline" className="w-full" onClick={() => unlockAngle(player)}>
                    Ändra min vinkel
                  </Button>
                )}
                {result && (
                  <div
                    className="rounded-lg bg-muted/50 p-3 text-center"
                    data-measured-player={player}
                  >
                    <p className="text-2xl font-bold">{angles[player]}°</p>
                    <p className="text-sm text-muted-foreground">
                      {result.differences[player]}° från målet · {result.points[player]} poäng
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {result && (
        <div
          className="mt-5 rounded-xl border border-primary bg-primary/10 p-4 text-center"
          data-result
        >
          <p className={`${full ? "text-3xl" : "text-xl"} font-bold`}>
            {result.winners.length === 2
              ? "Lika nära – båda får 1 poäng!"
              : `Spelare ${result.winners[0]} ligger närmast och får 1 poäng!`}
          </p>
          <Button className="mt-3" size="lg" onClick={nextRound}>
            Nästa omgång
          </Button>
        </div>
      )}
    </section>
  );
}
