import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { addSubResult } from "@/lib/addsub";
import { generateAdditionMoment } from "@/lib/addition-moments";
import { SheetTenFriends } from "./SheetTenFriends";

describe("SheetTenFriends", () => {
  it("visar 30 tiokamrater i tre kolumner med jämnt fördelade tomma fält", () => {
    const tasks = generateAdditionMoment(3, 30, () => 0.25).flatMap((entry) =>
      entry.kind === "setup" ? [entry.task] : [],
    );
    expect(tasks).toHaveLength(30);
    for (const task of tasks) expect(addSubResult(task)).toBe(10);

    const student = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers={false} />);
    const key = renderToStaticMarkup(<SheetTenFriends tasks={tasks} answers />);

    expect(student).toContain('data-friends-columns="3"');
    expect(student.match(/class="hundred-tasks-column"/g)).toHaveLength(3);
    expect(student.match(/class="hundred-task(?: hundred-task-fill-in)?"/g)).toHaveLength(30);
    expect(student.match(/hundred-task-left hundred-task-blank/g)).toHaveLength(10);
    expect(student.match(/hundred-task-right hundred-task-blank/g)).toHaveLength(10);
    expect(student.match(/class="hundred-task-answer"/g)).toHaveLength(10);
    expect(student).not.toContain("addsub-setup");
    expect(key).toContain("Addition – Facit");
    expect(key.match(/<strong>10<\/strong>/g)).toHaveLength(10);
  });
});
