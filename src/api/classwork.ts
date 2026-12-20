import { getUserName } from "./auth";
import { accessFor } from "./classroom";
import { GRADES_KEY, POSTS_KEY, WORK_KEY, delay, readList, writeList, type Grade, type Post, type Work, type WorkKind } from "./store";

export type { Work, WorkKind } from "./store";

export type WorkInput = {
  kind: WorkKind;
  title: string;
  instructions: string;
  dueDate?: string;
  points?: number;
};

const readWork = () => readList<Work>(WORK_KEY);
const writeWork = (list: Work[]) => writeList(WORK_KEY, list);

function findWork(workId: string, token: string) {
  const all = readWork();
  const work = all.find((w) => w.id === workId);
  if (!work) throw new Error("This item no longer exists");
  const access = accessFor(work.classId, token);
  if (!access.isTeacher) throw new Error("Only the teacher can change classwork");
  return { all, work, ...access };
}

export async function listWork(classId: string, token: string): Promise<Work[]> {
  await delay(250);
  accessFor(classId, token);
  return readWork()
    .filter((w) => w.classId === classId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createWork(classId: string, input: WorkInput, token: string): Promise<Work> {
  await delay(300);
  const { userId, isTeacher } = accessFor(classId, token);
  if (!isTeacher) throw new Error("Only the teacher can add classwork");

  const now = new Date().toISOString();
  const work: Work = {
    id: crypto.randomUUID(),
    classId,
    kind: input.kind,
    title: input.title.trim(),
    instructions: input.instructions.trim(),
    dueDate: input.kind === "assignment" ? input.dueDate || undefined : undefined,
    points: input.kind === "assignment" ? input.points : undefined,
    createdAt: now,
  };
  writeWork([work, ...readWork()]);

  const notice: Post = {
    id: crypto.randomUUID(),
    classId,
    authorId: userId,
    authorName: getUserName(userId),
    kind: input.kind,
    text: "",
    workId: work.id,
    workTitle: work.title,
    createdAt: now,
    comments: [],
  };
  writeList(POSTS_KEY, [notice, ...readList<Post>(POSTS_KEY)]);
  return work;
}

export async function updateWork(workId: string, input: WorkInput, token: string): Promise<Work> {
  await delay(300);
  const { all, work } = findWork(workId, token);

  work.title = input.title.trim();
  work.instructions = input.instructions.trim();
  if (work.kind === "assignment") {
    work.dueDate = input.dueDate || undefined;
    work.points = input.points;
  }
  work.updatedAt = new Date().toISOString();
  writeWork(all);

  // keep the title shown in the Stream notice in sync
  const posts = readList<Post>(POSTS_KEY);
  posts.forEach((p) => {
    if (p.workId === workId) p.workTitle = work.title;
  });
  writeList(POSTS_KEY, posts);
  return work;
}

export async function deleteWork(workId: string, token: string): Promise<void> {
  await delay(300);
  const { all } = findWork(workId, token);
  writeWork(all.filter((w) => w.id !== workId));
  writeList(POSTS_KEY, readList<Post>(POSTS_KEY).filter((p) => p.workId !== workId));
  writeList(GRADES_KEY, readList<Grade>(GRADES_KEY).filter((g) => g.workId !== workId));
}
