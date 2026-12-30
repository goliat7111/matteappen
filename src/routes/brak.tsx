import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { ArrowLeft, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/brak")({
  head: () => ({
    meta: [
      { title: "Bråk – Matteappen" },
      {
        name: "description",
        content: "Övningar, bildstöd, mallar och spel för att arbeta med bråk.",
      },
    ],
  }),
  component: FractionPage,
});

const templates = [
  { id: "fraction-wall", title: "Bråk-planket", description: "Jämför bråk med hjälp av plank." },
  { id: "fraction-circles", title: "Bråkcirklar", description: "Visa bråk som cirklar." },
  { id: "fraction-rectangles", title: "Bråkrektanglar", description: "Visa bråk som rektanglar." },
  { id: "fraction-symbols", title: "Bråk med symboler", description: "Visa bråk med symboler." },
  {
    id: "fraction-decimals",
    title: "Talformer",
    description: "Jämför bråkform, namn och decimalform.",
  },
] as const;

const cardClass =
  "group flex items-center gap-3 rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md";
const arrowClass =
  "ml-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary";

function FractionPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-4">
          <TeacherBadge />
          <div className="min-w-0 flex-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Till startsidan
            </Link>
            <h1 className="font-display text-2xl font-semibold">Bråk</h1>
            <p className="text-sm text-muted-foreground">Övningar, bildstöd, mallar och spel</p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <section aria-labelledby="fraction-exercises">
          <h2 id="fraction-exercises" className="font-display text-2xl font-semibold">
            Övningar
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Link to="/brakforstaelse" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Bråkförståelse</h3>
                <p className="text-sm text-muted-foreground">
                  Skapa nivåbaserade arbetsblad om helheter, delar och antal.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/brakaddition-nivaer" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Nivåbaserad bråkaddition</h3>
                <p className="text-sm text-muted-foreground">
                  Skapa arbetsblad och facit utifrån additionsmoment A01–A48.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/braksubtraktion-nivaer" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Nivåbaserad bråksubtraktion</h3>
                <p className="text-sm text-muted-foreground">
                  Skapa arbetsblad och facit utifrån subtraktionsmoment S01–S50.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/brakmultiplikation-nivaer" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">
                  Nivåbaserad bråkmultiplikation
                </h3>
                <p className="text-sm text-muted-foreground">
                  Skapa arbetsblad och facit utifrån multiplikationsmoment M01–M50.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/brakdivision-nivaer" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Nivåbaserad bråkdivision</h3>
                <p className="text-sm text-muted-foreground">
                  Skapa arbetsblad och facit utifrån divisionsmoment D01–D60.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/addition" search={{ exercise: "fractions" }} className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Addera bråk</h3>
                <p className="text-sm text-muted-foreground">
                  Skapa uppgifter med valbart bildstöd.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/subtraktion" search={{ exercise: "fractions" }} className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Subtrahera bråk</h3>
                <p className="text-sm text-muted-foreground">
                  Öva subtraktion och växling med bråk.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
          </div>
        </section>
        <section aria-labelledby="fraction-templates">
          <h2 id="fraction-templates" className="font-display text-2xl font-semibold">
            Bildstöd och mallar
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {templates.map((template) => (
              <Link
                key={template.id}
                to="/mallar"
                search={{ template: template.id }}
                className={cardClass}
              >
                <div>
                  <h3 className="font-display text-lg font-semibold">{template.title}</h3>
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                </div>
                <ArrowRight className={arrowClass} />
              </Link>
            ))}
          </div>
        </section>
        <section aria-labelledby="fraction-games">
          <h2 id="fraction-games" className="font-display text-2xl font-semibold">
            Spel
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Link to="/gor-en-hel" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Gör en hel</h3>
                <p className="text-sm text-muted-foreground">
                  Hitta bråk som tillsammans bildar en hel.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
            <Link to="/para-ihop" className={cardClass}>
              <div>
                <h3 className="font-display text-lg font-semibold">Para ihop</h3>
                <p className="text-sm text-muted-foreground">
                  Matcha bråk, decimaler, procent och bilder.
                </p>
              </div>
              <ArrowRight className={arrowClass} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
