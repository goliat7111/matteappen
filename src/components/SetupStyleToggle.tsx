import { useState } from "react";
import { RefreshCw } from "lucide-react";

export function SetupStyleToggle({
  ownSetup,
  onChange,
  showSetupStyle = true,
  showClean = true,
  clean,
  onCleanChange,
  onRandomize,
  randomizeInHeading = false,
  headMath,
  onHeadMathChange,
  headMathAlternateLabel = "Uppställning",
}: {
  ownSetup?: boolean;
  onChange?: (ownSetup: boolean) => void;
  showSetupStyle?: boolean;
  showClean?: boolean;
  clean?: boolean;
  onCleanChange?: (clean: boolean) => void;
  onRandomize?: () => void;
  randomizeInHeading?: boolean;
  headMath?: boolean;
  onHeadMathChange?: (headMath: boolean) => void;
  headMathAlternateLabel?: string;
}) {
  const [localClean, setLocalClean] = useState(false);
  const isClean = clean ?? localClean;
  const headMathTarget = headMath ? headMathAlternateLabel : "Huvudräkning";
  const randomizeButton = onRandomize ? (
    <button
      type="button"
      aria-label="Slumpa"
      title="Slumpa"
      onClick={onRandomize}
      className={`randomize-button rounded-md border border-input text-sm font-medium hover:bg-accent ${randomizeInHeading ? "p-2" : "px-3 py-1.5"}`}
    >
      <RefreshCw className={randomizeInHeading ? "h-4 w-4" : "mr-1 inline h-4 w-4"} />
      {!randomizeInHeading && "Slumpa"}
    </button>
  ) : null;
  return (
    <fieldset aria-label="Utformning av elevblad" className="space-y-2">
      <legend
        className={
          randomizeInHeading
            ? "flex w-full items-center justify-between gap-3 text-sm font-medium"
            : "text-sm font-medium"
        }
      >
        <span>Utformning av elevblad</span>
        {randomizeInHeading && randomizeButton}
      </legend>
      <div className="flex flex-wrap gap-2">
        {showSetupStyle && ownSetup !== undefined && onChange && (
          <button
            type="button"
            aria-label={ownSetup ? "Växla till uppställning" : "Växla till Ej uppst."}
            onClick={() => onChange(!ownSetup)}
            className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
          >
            {ownSetup ? "Uppst." : "Ej uppst."}
          </button>
        )}
        {showClean && (
          <button
            type="button"
            onClick={() => {
              if (onCleanChange) onCleanChange(!isClean);
              else setLocalClean(!isClean);
            }}
            className="mode-toggle-button w-16 justify-center rounded-md px-2 py-1.5 text-sm font-medium"
          >
            {isClean ? "Rutnät" : "Clean"}
          </button>
        )}
        {onHeadMathChange && (
          <button
            type="button"
            aria-label={`Växla till ${headMathTarget}`}
            onClick={() => onHeadMathChange(!headMath)}
            className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
          >
            {headMathTarget}
          </button>
        )}
        {!randomizeInHeading && randomizeButton}
      </div>
    </fieldset>
  );
}
