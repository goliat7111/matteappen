import { RandomizeButton } from "@/components/RandomizeButton";
import { useState } from "react";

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
  const randomizeButton = onRandomize ? <RandomizeButton onClick={onRandomize} /> : null;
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
