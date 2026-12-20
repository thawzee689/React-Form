export const CLASSES_KEY = "classroom_classes";
export const POSTS_KEY = "classroom_posts";
export const WORK_KEY = "classroom_work";
export const GRADES_KEY = "classroom_grades";

export const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

export function readList<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}

export function writeList<T>(key: string, list: T[]) {
  localStorage.setItem(key, JSON.stringify(list));
}

export type Comment = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
};

export type PostKind = "announcement" | "assignment" | "material";

export type Post = {
  id: string;
  classId: string;
  authorId: string;
  authorName: string;
  kind: PostKind;
  text: string;
  workId?: string;
  workTitle?: string;
  createdAt: string;
  editedAt?: string;
  comments: Comment[];
};


export type Grade = {
  classId: string;
  workId: string;
  studentId: string;
  score: number;
  updatedAt: string;
};


export type WorkKind = "assignment" | "material";

export type Work = {
  id: string;
  classId: string;
  kind: WorkKind;
  title: string;
  instructions: string;
  dueDate?: string;
  points?: number;
  createdAt: string;
  updatedAt?: string;
};
