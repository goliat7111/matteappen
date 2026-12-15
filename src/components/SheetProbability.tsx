import { SheetHeader } from "./SheetHeader";

export type ProbabilityProtocol = "bottles" | "coins" | "dice";

const bottleCategories = ["Röd", "Gul", "Vit", "Totalt"];
const bottleLabels = ["Resultat", "Andel", "%", "Sannolikhet"];

function ProtocolTable({
  categories,
  compact = false,
}: {
  categories: string[];
  compact?: boolean;
}) {
  return (
    <table className={`probability-table${compact ? " probability-table--compact" : ""}`}>
      <thead>
        <tr>
          <th scope="col"></th>
          {categories.map((category) => (
            <th scope="col" key={category}>
              {category}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {bottleLabels.map((label) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {categories.map((category) => (
              <td key={category}></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BottleProtocol() {
  return (
    <div className="probability-bottles">
      {Array.from({ length: 8 }, (_, index) => (
        <section className="probability-experiment" key={index}>
          <h3>Skaka flaska {String.fromCharCode(65 + index)}</h3>
          <ProtocolTable categories={bottleCategories} compact />
        </section>
      ))}
    </div>
  );
}

function CoinProtocol() {
  return (
    <div className="probability-pair">
      <section className="probability-experiment">
        <h3>Kasta ett mynt</h3>
        <ProtocolTable categories={["Krona", "Klave", "Totalt"]} />
      </section>
      <section className="probability-experiment">
        <h3>Kasta två mynt</h3>
        <ProtocolTable categories={["Krona–krona", "Krona–klave", "Klave–klave", "Totalt"]} />
      </section>
    </div>
  );
}

function DiceProtocol() {
  return (
    <div className="probability-dice">
      <section className="probability-experiment">
        <h3>Slå en tärning</h3>
        <ProtocolTable categories={["1", "2", "3", "4", "5", "6", "Totalt"]} />
      </section>
      <section className="probability-experiment">
        <h3>Slå två tärningar · summan</h3>
        <ProtocolTable
          categories={["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "Totalt"]}
          compact
        />
      </section>
    </div>
  );
}

export function BottleRecordingSheet() {
  return (
    <div className="a4-page flex h-[297mm] flex-col text-sheet-ink" data-sheet="bottle-protocol">
      <SheetHeader title="Flaskexperiment" subtitle="Resultat och andelar" score=" " />
      <div className="game-sheet-instructions mt-[4mm] leading-snug">
        <p>Skriv in färgerna och sätt ett streck för varje resultat. Räkna sedan ihop strecken.</p>
        <p>
          När du har gjort minst en skakning är andelen för en färg antalet resultat för färgen
          delat med det totala antalet skakningar.
        </p>
        <p>
          Vid fler än fyra färger: använd ett blad till och skriv samma totala antal skakningar på
          båda bladen.
        </p>
      </div>
      <table className="mt-[4mm] w-full table-fixed border-collapse text-[11pt]">
        <thead>
          <tr>
            <th scope="col" className="w-[28mm] border border-sheet-ink p-[2mm] text-left">
              Färg
            </th>
            <th scope="col" className="border border-sheet-ink p-[2mm] text-left">
              Streck för varje resultat
            </th>
            <th scope="col" className="w-[25mm] border border-sheet-ink p-[2mm] text-left">
              Antal
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 4 }, (_, index) => (
            <tr key={index} className="h-[21mm]">
              <th
                scope="row"
                className="border border-sheet-ink p-[2mm] text-left align-top font-normal"
              >
                {index + 1}.
              </th>
              <td className="border border-sheet-ink" />
              <td className="border border-sheet-ink" />
            </tr>
          ))}
        </tbody>
      </table>
      <p className="my-[4mm] text-[11pt]">Totalt antal skakningar: __________________</p>
      <h3 className="text-[12pt] font-bold">Räkna ut andelarna</h3>
      <p className="mt-[1mm] text-[10pt]">Antal för färgen / totalt antal skakningar = andel</p>
      <div className="mt-[3mm] grid flex-1 grid-cols-2 grid-rows-2 gap-[3mm]">
        {Array.from({ length: 4 }, (_, index) => (
          <section key={index} className="rounded-[2mm] border border-sheet-ink p-[3mm]">
            <h4 className="text-[11pt] font-semibold">Färg {index + 1}: __________________</h4>
          </section>
        ))}
      </div>
    </div>
  );
}

export function SheetProbability({ protocol }: { protocol: ProbabilityProtocol }) {
  const title = protocol === "bottles" ? "Flaskor" : protocol === "coins" ? "Mynt" : "Tärningar";
  return (
    <div className="a4-page landscape probability-page">
      <SheetHeader title="Sannolikhet och statistik" subtitle={title} score=" " />
      <p className="probability-instruction">
        Genomför försöken. Fyll i resultat, andel, procent och sannolikhet.
      </p>
      {protocol === "bottles" ? (
        <BottleProtocol />
      ) : protocol === "coins" ? (
        <CoinProtocol />
      ) : (
        <DiceProtocol />
      )}
    </div>
  );
}
