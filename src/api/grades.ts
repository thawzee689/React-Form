import { accessFor } from "./classroom";
import { GRADES_KEY, WORK_KEY, delay, readList, writeList, type Grade, type Work } from "./store";

export type { Grade } from "./store";

function requireTeacher(classId: string, token: string) {
  const access = accessFor(classId, token);
  if (!access.isTeacher) throw new Error("Only the teacher can see and change grades");
  return access;
}

export async function listGrades(classId: string, token: string): Promise<Grade[]> {
  await delay(250);
  requireTeacher(classId, token);
  return readList<Grade>(GRADES_KEY).filter((g) => g.classId === classId);
}

/** Saves one score. `score = null` clears it. */
export async function setGrade(
  classId: string,
  workId: string,
  studentId: string,
  score: number | null,
  token: string
): Promise<Grade | null> {
  await delay(150);
  const { classroom } = requireTeacher(classId, token);

  const work = readList<Work>(WORK_KEY).find((w) => w.id === workId && w.classId === classId);
  if (!work || work.kind !== "assignment") throw new Error("This assignment no longer exists");
  if (!classroom.memberIds.includes(studentId)) throw new Error("This student is no longer in the class");

  if (score !== null) {
    if (!Number.isFinite(score) || score < 0) throw new Error("Enter a number that is 0 or more");
    if (work.points !== undefined && score > work.points) throw new Error(`The maximum for this assignment is ${work.points}`);
  }

  const rest = readList<Grade>(GRADES_KEY).filter(
    (g) => !(g.classId === classId && g.workId === workId && g.studentId === studentId)
  );
  const grade: Grade | null =
    score === null ? null : { classId, workId, studentId, score, updatedAt: new Date().toISOString() };
  writeList(GRADES_KEY, grade ? [...rest, grade] : rest);
  return grade;
}
