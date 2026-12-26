import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { addSubResult } from "@/lib/addsub";
import { generateAdditionMoment } from "@/lib/addition-moments";
import { SheetTenFriends } from "./SheetTenFriends";

describe("SheetTenFriends", () => {
  it("visar 36 kombinationer i tre kolumner om 12 uttryck", () => {
    const tasks = generateAdditionMoment(3, 36, () => 0.25).flatMap((entry) =>
      entry.kind === "setup" ? [entry.task] : [],
    );
    expect(tasks).toHaveLength(36);

    const student = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers={false} />);
    const key = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers />);

    expect(student).toContain('data-friends-columns="3"');
    expect(student).toContain("av 36");
    expect(student.match(/hundred-task-ten-friend-equation/g)).toHaveLength(36);
    expect(student.match(/class="hundred-tasks-column"/g)).toHaveLength(3);
    expect(student.match(/<span>10<\/span>/g)).toHaveLength(36);
    expect(key.match(/>9<\/span>/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });

  it("visar 36 tiokamrater i tre kolumner med tom svarsruta i varje uttryck", () => {
    const tasks = generateAdditionMoment(3, 36, () => 0.25).flatMap((entry) =>
      entry.kind === "setup" ? [entry.task] : [],
    );
    expect(tasks).toHaveLength(36);
    for (const task of tasks) expect(addSubResult(task)).toBe(10);

    const student = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers={false} />);
    const key = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers />);

    expect(student).toContain('data-friends-columns="3"');
    expect(student.match(/class="hundred-tasks-column"/g)).toHaveLength(3);
    expect(student.match(/hundred-task-ten-friend-equation/g)).toHaveLength(36);
    expect(student.match(/hundred-task-blank/g)).toHaveLength(36);
    expect(student).not.toContain("addsub-setup");
    expect(key).toContain("Addition – Facit");
  });
});
