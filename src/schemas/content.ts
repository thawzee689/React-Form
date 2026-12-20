import { z } from "zod";

export const postSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write something first")
    .max(1000, "Keep it under 1000 characters"),
});

export type PostValues = z.infer<typeof postSchema>;

export const workSchema = z.object({
  kind: z.enum(["assignment", "material"]),
  title: z.string().trim().min(1, "Enter a title").max(100, "Title must be 100 characters or fewer"),
  instructions: z.string().trim().max(1000, "Instructions must be 1000 characters or fewer").optional(),
  dueDate: z.string().optional(),
  points: z
    .string()
    .optional()
    .refine((v) => !v || (/^\d+$/.test(v) && Number(v) <= 1000), "Use a whole number from 0 to 1000"),
});

export type WorkValues = z.infer<typeof workSchema>;
