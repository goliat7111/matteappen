import { useState } from "react";

export function SetupStyleToggle({
  ownSetup,
  onChange,
  showSetupStyle = true,
  showClean = true,
  clean,
  onCleanChange,
}: {
  ownSetup?: boolean;
  onChange?: (ownSetup: boolean) => void;
  showSetupStyle?: boolean;
  showClean?: boolean;
  clean?: boolean;
  onCleanChange?: (clean: boolean) => void;
}) {
  const [localClean, setLocalClean] = useState(false);
  const isClean = clean ?? localClean;
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Utformning av elevblad</legend>
      <div className="flex flex-wrap gap-2">
        {showSetupStyle && ownSetup !== undefined && onChange && (
          <button
            type="button"
            aria-label={ownSetup ? "Växla till Ej uppst." : "Växla till uppställning"}
            onClick={() => onChange(!ownSetup)}
            className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
          >
            {ownSetup ? "Ej uppst." : "Uppst."}
          </button>
        )}
        {showClean && (
          <button
            type="button"
            onClick={() => {
              if (onCleanChange) onCleanChange(!isClean);
              else setLocalClean(!isClean);
            }}
            className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
          >
            {isClean ? "Vanlig layout" : "Clean"}
          </button>
        )}
      </div>
    </fieldset>
  );
}
