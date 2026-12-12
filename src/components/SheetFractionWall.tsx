import type { CSSProperties } from "react";

export function SheetFractionWall({
  colors,
  landscape = false,
  count = 1,
  showValues = true,
}: {
  colors: boolean;
  landscape?: boolean;
  count?: 1 | 2;
  showValues?: boolean;
}) {
  return (
    <div
      className={`a4-page fraction-wall-page${colors ? " fraction-wall-page--color" : ""}${landscape ? " landscape" : ""}`}
    >
      <div
        className={`fraction-wall-panels fraction-wall-panels--${count}`}
        style={{ "--fraction-wall-count": count } as CSSProperties}
      >
        {Array.from({ length: count }, (_, plank) => (
          <section className="fraction-wall-board" key={plank}>
            <h2 className="fraction-wall-title">”Bråk-planket”</h2>
            <div
              className="fraction-wall"
              aria-label={`Bråkplank ${plank + 1}, rader indelade i en till elva delar`}
            >
              {Array.from({ length: 11 }, (_, row) => {
                const parts = row + 1;
                return (
                  <div
                    key={parts}
                    className="fraction-wall-row"
                    style={{ "--fraction-parts": parts } as CSSProperties}
                    aria-label={`${parts} ${parts === 1 ? "del" : "delar"}`}
                  >
                    {Array.from({ length: parts }, (_, part) => (
                      <div key={part} className="fraction-wall-cell">
                        {showValues && (
                          <span
                            className="fraction-wall-value"
                            role="img"
                            aria-label={`1/${parts}`}
                          >
                            <span aria-hidden="true">1</span>
                            <span className="fraction-wall-bar" aria-hidden="true" />
                            <span aria-hidden="true">{parts}</span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
