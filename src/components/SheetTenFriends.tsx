import type { AddSubTask } from "@/lib/addsub";
import { addSubHundredTask } from "./addSubHundredTask";
import { SheetHundred } from "./SheetHundred";

export function SheetTenFriends({
  tasks,
  answers,
  subtitleOverride,
}: {
  tasks: readonly AddSubTask[];
  answers: boolean;
  subtitleOverride?: string;
}) {
  const hundredTasks = tasks.map((task, index) =>
    index % 3 === 2
      ? addSubHundredTask(task, "add")
      : addSubHundredTask({ ...task, blankTerm: index % 3 === 0 ? 0 : 1 }, "add"),
  );
  return (
    <SheetHundred
      tasks={hundredTasks}
      operation="Addition"
      answers={answers}
      sheetTitle="Addition"
      subtitle={subtitleOverride ?? "Moment 3 · Tiokamrater"}
      friendsLayout
    />
  );
}
