import teacherBadge from "@/assets/magnus-lararmarke.png";

/**
 * Magnus lärarmärke.
 *
 * Visas till vänster i sidhuvudet på alla sidor i webbläsaren.
 * Sidhuvuden har klassen `no-print`, så märket följer aldrig med på utskrifter eller PDF.
 */
export function TeacherBadge() {
  return (
    <img
      src={teacherBadge}
      alt="Magnus Larssons lärarmärke"
      width={56}
      height={76}
      fetchPriority="high"
      className="no-print h-[76px] w-auto shrink-0 object-contain"
    />
  );
}
