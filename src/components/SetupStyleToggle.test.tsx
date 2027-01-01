import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SetupStyleToggle } from "./SetupStyleToggle";

describe("SetupStyleToggle", () => {
  it("offers a non-prearranged worksheet when the operands are arranged", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle ownSetup={false} onChange={() => {}} showClean={false} />,
    );

    expect(markup).toContain(">Ej uppställning</button>");
    expect(markup).not.toContain('aria-label="Växla till');
    expect(markup).not.toContain("aria-pressed");
  });

  it("offers arranged operands when students create their own setup", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle ownSetup onChange={() => {}} showClean={false} />,
    );

    expect(markup).toContain(">Uppställning</button>");
    expect(markup).not.toContain('aria-label="Växla till');
    expect(markup).not.toContain("aria-pressed");
  });

  it("keeps the same button color in both modes", () => {
    const blankBox = renderToStaticMarkup(
      <SetupStyleToggle ownSetup={false} onChange={() => {}} />,
    );
    const setup = renderToStaticMarkup(<SetupStyleToggle ownSetup onChange={() => {}} />);
    const buttonClass = "mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium";

    expect(blankBox).toContain(buttonClass);
    expect(setup).toContain(buttonClass);
  });

  it("places a Clean toggle beside the setup style button", () => {
    const markup = renderToStaticMarkup(<SetupStyleToggle ownSetup onChange={() => {}} />);
    const setupIndex = markup.indexOf(">Uppställning</button>");
    const cleanIndex = markup.indexOf(">Clean</button>");

    expect(setupIndex).toBeGreaterThan(-1);
    expect(cleanIndex).toBeGreaterThan(setupIndex);
    expect(markup).not.toContain("aria-pressed");
  });

  it("places the optional randomize action to the right of Clean", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle showSetupStyle={false} onRandomize={() => {}} />,
    );
    const cleanIndex = markup.indexOf(">Clean</button>");
    const randomizeIndex = markup.indexOf('aria-label="Slumpa"');

    expect(cleanIndex).toBeGreaterThan(-1);
    expect(randomizeIndex).toBeGreaterThan(cleanIndex);
    expect(markup).toContain("randomize-button");
    expect(markup).toContain('title="Slumpa"');
    expect(markup).not.toContain(">Slumpa</button>");
  });

  it("can place the randomize action to the right of the heading", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle
        showSetupStyle={false}
        showClean={false}
        onRandomize={() => {}}
        randomizeInHeading
      />,
    );
    const headingIndex = markup.indexOf(">Utformning av elevblad</span>");
    const buttonIndex = markup.indexOf('aria-label="Slumpa"');
    const legendEndIndex = markup.indexOf("</legend>");

    expect(headingIndex).toBeGreaterThan(-1);
    expect(buttonIndex).toBeGreaterThan(headingIndex);
    expect(buttonIndex).toBeLessThan(legendEndIndex);
    expect(markup).not.toContain(">Slumpa</button>");
    expect(markup).toContain('title="Slumpa"');
  });

  it("can show Clean without a setup-style toggle for other twelve-task worksheets", () => {
    const markup = renderToStaticMarkup(<SetupStyleToggle showSetupStyle={false} showClean />);

    expect(markup).toContain(">Clean</button>");
    expect(markup).not.toContain(">Uppställning</button>");
    expect(markup).not.toContain(">Ej uppställning</button>");
  });

  it("reflects the controlled Clean selection", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle showSetupStyle={false} clean onCleanChange={() => {}} />,
    );

    expect(markup).toContain(">Rutnät</button>");
    expect(markup).not.toContain("aria-pressed");
  });

  it("can hide Clean when the selected worksheet does not have twelve tasks", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle ownSetup onChange={() => {}} showClean={false} />,
    );

    expect(markup).toContain(">Uppställning</button>");
    expect(markup).not.toContain(">Clean</button>");
  });

  it("uses the current worksheet type for the alternative head-math mode", () => {
    const regular = renderToStaticMarkup(
      <SetupStyleToggle headMath={false} onHeadMathChange={() => {}} />,
    );
    const fraction = renderToStaticMarkup(
      <SetupStyleToggle
        headMath
        onHeadMathChange={() => {}}
        headMathAlternateLabel="Bråkuppgifter"
      />,
    );

    expect(regular).toContain('aria-label="Växla till Huvudräkning"');
    expect(regular).toContain(">Huvudräkning</button>");
    expect(fraction).toContain('aria-label="Växla till Bråkuppgifter"');
    expect(fraction).toContain(">Bråkuppgifter</button>");
    expect(regular).not.toContain("aria-pressed");
    expect(fraction).not.toContain("aria-pressed");
  });

  it("leaves the calculation support box empty by default", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle showSetupStyle={false} onSupportChange={() => {}} />,
    );

    expect(markup).toContain("Räknestöd");
    expect(markup).not.toContain("checked");
  });

  it("shows the calculation support box as checked when support is on", () => {
    const markup = renderToStaticMarkup(
      <SetupStyleToggle showSetupStyle={false} support onSupportChange={() => {}} />,
    );

    expect(markup).toContain('checked=""');
  });
});
