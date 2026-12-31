import { divisionSteps, type DivisionTask } from "@/lib/division";
import { formatDecimal } from "@/lib/worksheets";
import { SheetHeader } from "./SheetHeader";

function DecimalShiftWorking({
  places,
  dividendText,
  divisorText,
  quotientText,
  answers,
}: {
  places: 1 | 2 | 3;
  dividendText: string;
  divisorText: string;
  quotientText: string;
  answers: boolean;
}) {
  return (
    <div className="decimal-shift-working" aria-label={`${dividendText} delat med ${divisorText}`}>
      <div className="decimal-shift-visual">
        <span>{dividendText}</span>
        <span className="decimal-shift-down" aria-hidden="true">
          ↓
        </span>
        {answers ? (
          <span className="decimal-shift-result">{quotientText}</span>
        ) : (
          <span className="division-answer" aria-label="Skriv svar" />
        )}
      </div>
      <p className="decimal-shift-explanation">
        <span className="decimal-shift-left" aria-hidden="true">
          ←
        </span>
        Decimalkommat flyttas {places} steg åt vänster.
      </p>
    </div>
  );
}

export function SheetDivision({
  tasks,
  answers,
  ownSetup,
  progression = false,
  startIndex = 0,
  clean = false,
  showHeader = true,
  scoreTotal = tasks.length,
  subtitleOverride,
  mixedMoments = false,
}: {
  tasks: DivisionTask[];
  answers: boolean;
  ownSetup: boolean;
  progression?: boolean;
  startIndex?: number;
  clean?: boolean;
  showHeader?: boolean;
  scoreTotal?: number;
  subtitleOverride?: string;
  mixedMoments?: boolean;
}) {
  const withRemainder = tasks.some((task) => task.remainder > 0);
  const challenges = tasks.some((t) => t.note);
  const extend = tasks.every((t) => t.shownDecimals);
  const extras = tasks.map((t) =>
    Math.max(0, (t.quotientDecimals ?? 0) - (t.dividendDecimals ?? 0)),
  );
  const extra = Math.max(0, ...extras);
  const extraText =
    extra === 0
      ? "går jämnt ut"
      : extras.every((e) => e === extras[0])
        ? `${extra} extra decimal${extra > 1 ? "er" : ""} i svaret`
        : `${Math.min(...extras)}–${extra} extra decimaler i svaret`;
  const decimal = tasks.some((t) => (t.dividendDecimals ?? 0) > 0) || extra > 0;
  const subtitle = progression
    ? "Progressionsserie · heltalsdivision"
    : challenges
      ? "Utmaningar"
      : extend
        ? "Förlänga eller förkorta"
        : withRemainder
          ? "Med rest"
          : !decimal
            ? "Utan rest"
            : `Decimaltal · ${extraText}`;
  // Utan märkning går det inte att veta om 7 / 2 ska bli "3 rest 1" eller "3,5".
  const showAnswerForm = mixedMoments && withRemainder && extra > 0;
  const mixedTask = showAnswerForm
    ? " Vid uppgifterna står det om du ska svara med rest eller decimaler."
    : withRemainder
      ? " Ange resten när divisionen inte går jämnt ut."
      : extra
        ? " Lägg till nollor när det behövs och räkna tills det går jämnt ut."
        : "";
  const task = mixedMoments
    ? mixedTask
    : challenges
      ? ""
      : extend
        ? ""
        : withRemainder
          ? " Ange svaret och resten."
          : extra
            ? " Lägg till nollor och räkna tills det går jämnt ut."
            : "";
  const hasDecimalShift = tasks.some((t) => t.decimalShiftPlaces !== undefined);
  const onlyDecimalShift =
    tasks.length > 0 && tasks.every((t) => t.decimalShiftPlaces !== undefined);
  const instruction = answers
    ? onlyDecimalShift
      ? "Facit. Vid division med 10, 100 och 1 000 flyttas decimalkommat 1, 2 eller 3 steg åt vänster. Pilarna visar positionsflytten."
      : hasDecimalShift
        ? "Facit. Vid division med 10, 100 och 1 000 flyttas decimalkommat åt vänster. Övriga uppgifter visas med kort division."
        : challenges
          ? "Facit med kort division. Texten vid varje uppgift visar vilken utmaning den tränar."
          : extend
            ? "Facit. Uppställningen visar talet efter att du förlängt eller förkortat."
            : `Facit med kort division. Små siffror visar överförda rester.${extra ? " Tillagda nollor i rött." : ""}`
    : onlyDecimalShift
      ? "Dividera med 10, 100 eller 1 000 genom att flytta decimalkommat 1, 2 eller 3 steg åt vänster. Skriv svaret på linjen."
      : hasDecimalShift
        ? `Vid division med 10, 100 och 1 000 flyttas decimalkommat åt vänster.${ownSetup ? " Skriv din egen uppställning för övriga uppgifter." : " Räkna övriga uppgifter med kort division."}`
        : extend
          ? "Förläng eller förkorta så att nämnaren blir ett heltal, och räkna sedan i huvudet. Visa gärna hur du tänker."
          : clean
            ? "Räkna ut uppgifterna i ditt räknehäfte."
            : ownSetup
              ? `Skriv din egen uppställning i rutan.${task || " Räkna ut svaret."}`
              : `Räkna med kort division.${task || " Visa dina uträkningar."}`;
  const renderedTasks = tasks.map((t, i) => {
    const dividendText = formatDecimal(
      t.shownDecimals?.raw ?? t.dividend,
      t.shownDecimals?.dividend ?? t.dividendDecimals,
    );
    const divisorText = formatDecimal(t.divisor, t.shownDecimals?.divisor ?? 0);
    const quotientText = formatDecimal(t.quotient, t.quotientDecimals);
    return (
      <section key={i} className="own-setup-task" aria-label={`Uppgift ${startIndex + i + 1}`}>
        <div className="own-setup-expression addsub-expression">
          <span className="own-setup-number">{startIndex + i + 1})</span>
          {progression ? (
            <span className="division-expression">
              {dividendText} / {divisorText}
            </span>
          ) : (
            <>
              {dividendText} / {divisorText}
            </>
          )}
          {showAnswerForm && (t.remainder > 0 || extras[i]! > 0) && (
            <span className="division-answer-form">
              {t.remainder > 0 ? "Med rest" : "Med decimaler"}
            </span>
          )}
          {answers && t.note && (
            <span className="division-note">
              {progression ? "" : " · "}
              {t.note}
            </span>
          )}
        </div>
        {!(clean && !answers) && (
          <div
            className={`exercise-twelve-box division-box${ownSetup && !answers && !t.decimalShiftPlaces ? " division-box--grid" : ""}`}
          >
            {(answers || !ownSetup || t.decimalShiftPlaces) &&
              (t.decimalShiftPlaces ? (
                <DecimalShiftWorking
                  places={t.decimalShiftPlaces}
                  dividendText={dividendText}
                  divisorText={divisorText}
                  quotientText={quotientText}
                  answers={answers}
                />
              ) : (
                <div
                  className="short-division"
                  aria-label={`${dividendText} delat med ${divisorText}${answers ? ` är ${quotientText}${t.remainder > 0 ? ` rest ${t.remainder}` : ""}` : ""}`}
                >
                  <div className="division-fraction">
                    <div className="division-numerator">
                      {extend && !answers ? (
                        <span className="division-digit">{dividendText}</span>
                      ) : (
                        divisionSteps(t).map(
                          (step, n) =>
                            (!step.added || answers) && (
                              <span
                                className={`division-digit${step.added ? " is-added" : ""}`}
                                key={n}
                              >
                                {answers && step.incoming > 0 && <sup>{step.incoming}</sup>}
                                {step.digit}
                                {step.comma && (answers || (t.dividendDecimals ?? 0) > 0) && (
                                  <span className="worksheet-comma">,</span>
                                )}
                              </span>
                            ),
                        )
                      )}
                    </div>
                    <div className="division-denominator">
                      {extend && !answers ? divisorText : t.divisor}
                    </div>
                  </div>
                  <span>=</span>
                  <div className="division-result">
                    <span className={`division-answer${answers ? " is-answer" : ""}`}>
                      {answers ? quotientText : ""}
                    </span>
                    {t.remainder > 0 && (
                      <span className="division-remainder">
                        rest {answers ? t.remainder : "____"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    );
  });
  return (
    <div
      className={`a4-page exercise-twelve-page division-twelve-page${progression ? " division-progression-page" : ""}${clean && !answers ? " clean-worksheet" : ""}${!showHeader ? " clean-page-without-header" : ""}`}
    >
      {showHeader && (
        <SheetHeader
          title={answers ? "Division – Facit" : "Division"}
          subtitle={subtitleOverride ?? subtitle}
          score={`av ${scoreTotal}`}
        />
      )}
      {progression && (
        <p className="own-setup-instruction">
          Division - komplexitetsmatris · Uppgift {startIndex + 1}–{startIndex + tasks.length}.
          Uppgifterna följer en progression. Ange rest där divisionen inte går jämnt ut.
        </p>
      )}
      <p className="own-setup-instruction">{instruction}</p>
      <div className="exercise-twelve-grid">{renderedTasks}</div>
    </div>
  );
}
