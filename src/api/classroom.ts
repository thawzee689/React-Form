import type { ClassroomFormValues } from "../schemas/classroom";
import { getUserName, readToken } from "./auth";
import {
  CLASSES_KEY,
  GRADES_KEY,
  POSTS_KEY,
  WORK_KEY,
  delay,
  readList,
  writeList,
  type Grade,
  type Post,
  type Work,
} from "./store";

export type CreateClassroomPayload = Omit<ClassroomFormValues, "maxStudents"> & {
  maxStudents: number;
};

export type Classroom = CreateClassroomPayload & {
  id: string;
  ownerId: string;
  ownerName: string;
  inviteCode: string;
  memberIds: string[];
  createdAt: string;
};

export type Dashboard = { teaching: Classroom[]; enrolled: Classroom[] };

export type Member = { id: string; name: string };

export type ClassDetail = {
  classroom: Classroom;
  isTeacher: boolean;
  userId: string;
  students: Member[];
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I

const readAll = () => readList<Classroom>(CLASSES_KEY);
const writeAll = (list: Classroom[]) => writeList(CLASSES_KEY, list);

export function requireUserId(token: string) {
  const id = readToken(token);
  if (!id) throw new Error("Session expired. Log in again.");
  return id;
}


export function accessFor(classId: string, token: string) {
  const userId = requireUserId(token);
  const classroom = readAll().find((c) => c.id === classId);
  if (!classroom) throw new Error("This class does not exist (it may have been deleted)");
  const isTeacher = classroom.ownerId === userId;
  if (!isTeacher && !classroom.memberIds.includes(userId)) {
    throw new Error("You are not a member of this class");
  }
  return { classroom, userId, isTeacher };
}

function generateInviteCode(existing: Classroom[]): string {
  let code: string;
  do {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  } while (existing.some((c) => c.inviteCode === code));
  return code;
}

export async function createClassroom(payload: CreateClassroomPayload, token: string): Promise<Classroom> {
  await delay();
  const ownerId = requireUserId(token);
  const all = readAll();
  const classroom: Classroom = {
    ...payload,
    id: crypto.randomUUID(),
    ownerId,
    ownerName: getUserName(ownerId),
    inviteCode: generateInviteCode(all),
    memberIds: [],
    createdAt: new Date().toISOString(),
  };
  writeAll([classroom, ...all]);
  return classroom;
}

export async function joinClassroom(code: string, token: string): Promise<Classroom> {
  await delay();
  const userId = requireUserId(token);
  const all = readAll();
  const classroom = all.find((c) => c.inviteCode === code.trim().toUpperCase());

  if (!classroom) throw new Error("No class found with that invite code");
  if (classroom.ownerId === userId) throw new Error("You created this class, so you are already in it");
  if (classroom.memberIds.includes(userId)) throw new Error("You have already joined this class");
  if (classroom.memberIds.length >= classroom.maxStudents) throw new Error("This class is full");

  classroom.memberIds.push(userId);
  writeAll(all);
  return classroom;
}

export async function getDashboard(token: string): Promise<Dashboard> {
  await delay(250);
  const userId = requireUserId(token);
  const all = readAll();
  return {
    teaching: all.filter((c) => c.ownerId === userId),
    enrolled: all.filter((c) => c.memberIds.includes(userId)),
  };
}


export async function getClassroom(id: string, token: string): Promise<ClassDetail> {
  await delay(250);
  const { classroom, userId, isTeacher } = accessFor(id, token);
  return {
    classroom,
    userId,
    isTeacher,
    students: classroom.memberIds.map((mid) => ({ id: mid, name: getUserName(mid) })),
  };
}

export async function updateClassroom(id: string, payload: CreateClassroomPayload, token: string): Promise<Classroom> {
  await delay();
  const { isTeacher } = accessFor(id, token);
  if (!isTeacher) throw new Error("Only the teacher can edit this class");

  const all = readAll();
  const target = all.find((c) => c.id === id);
  if (!target) throw new Error("This class does not exist (it may have been deleted)");

  if (payload.maxStudents < target.memberIds.length) {
    throw new Error(
      `${target.memberIds.length} students have already joined. Maximum students cannot be lower than that.`
    );
  }

  Object.assign(target, payload);
  writeAll(all);
  return target;
}


export async function deleteClassroom(id: string, token: string): Promise<void> {
  await delay();
  const { isTeacher } = accessFor(id, token);
  if (!isTeacher) throw new Error("Only the teacher can delete this class");

  writeAll(readAll().filter((c) => c.id !== id));
  writeList(POSTS_KEY, readList<Post>(POSTS_KEY).filter((p) => p.classId !== id));
  writeList(WORK_KEY, readList<Work>(WORK_KEY).filter((w) => w.classId !== id));
  writeList(GRADES_KEY, readList<Grade>(GRADES_KEY).filter((g) => g.classId !== id));
}


function dropGrades(classId: string, studentId: string) {
  writeList(
    GRADES_KEY,
    readList<Grade>(GRADES_KEY).filter((g) => !(g.classId === classId && g.studentId === studentId))
  );
}


export async function removeStudent(classId: string, studentId: string, token: string): Promise<void> {
  await delay(300);
  const { isTeacher } = accessFor(classId, token);
  if (!isTeacher) throw new Error("Only the teacher can remove students");

  const all = readAll();
  const target = all.find((c) => c.id === classId);
  if (!target) throw new Error("This class does not exist (it may have been deleted)");
  target.memberIds = target.memberIds.filter((m) => m !== studentId);
  writeAll(all);
  dropGrades(classId, studentId);
}


export async function leaveClassroom(classId: string, token: string): Promise<void> {
  await delay(300);
  const { userId, isTeacher } = accessFor(classId, token);
  if (isTeacher) throw new Error("Teachers cannot leave their own class. Delete it instead.");

  const all = readAll();
  const target = all.find((c) => c.id === classId);
  if (!target) return;
  target.memberIds = target.memberIds.filter((m) => m !== userId);
  writeAll(all);
  dropGrades(classId, userId);
}
