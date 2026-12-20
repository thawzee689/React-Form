import { z } from "zod";

export const SUBJECTS = [
  "Mathematics",
  "Science",
  "English",
  "History",
  "Art",
  "Computer Science",
] as const;


export const classroomSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Class name must be at least 3 characters")
      .max(60, "Class name must be 60 characters or fewer"),
    section: z.string().trim().max(30, "Section must be 30 characters or fewer").optional(),
    subject: z.string().min(1, "Choose a subject"),
    room: z.string().trim().max(30, "Room must be 30 characters or fewer").optional(),
    description: z.string().trim().max(300, "Description must be 300 characters or fewer").optional(),

    maxStudents: z
      .string()
      .min(1, "Enter the maximum number of students")
      .refine((v) => /^\d+$/.test(v), "Use whole numbers only")
      .refine((v) => Number(v) >= 1 && Number(v) <= 200, "Choose a number between 1 and 200"),
    startDate: z.string().min(1, "Pick a start date"),
    endDate: z.string().min(1, "Pick an end date"),
    visibility: z.enum(["public", "private"]),
  })
  .refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export type ClassroomFormValues = z.infer<typeof classroomSchema>;

/* ---------- Join class ---------- */
export const joinSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter the invite code")
    .regex(/^[A-Za-z0-9]{6}$/, "An invite code is 6 letters or numbers"),
});

export type JoinFormValues = z.infer<typeof joinSchema>;
