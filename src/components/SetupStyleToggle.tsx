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
  support,
  onSupportChange,
  supportDisabled = false,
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
  support?: boolean;
  onSupportChange?: (support: boolean) => void;
  supportDisabled?: boolean;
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
      className={`randomize-button inline-flex items-center justify-center rounded-md border border-input text-sm font-medium hover:bg-accent ${randomizeInHeading ? "size-9 shrink-0" : "px-3 py-1.5"}`}
    >
      <RefreshCw aria-hidden="true" className="h-4 w-4" />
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
        {onSupportChange && (
          <label
            className={`flex items-center gap-1.5 text-sm font-medium${supportDisabled ? " text-muted-foreground" : ""}`}
          >
            <input
              type="checkbox"
              checked={support ?? false}
              disabled={supportDisabled}
              onChange={(event) => onSupportChange(event.target.checked)}
              className="h-4 w-4 shrink-0 accent-primary"
            />
            Räknestöd
          </label>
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
