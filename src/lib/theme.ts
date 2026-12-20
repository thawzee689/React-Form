import { SUBJECTS } from "../schemas/classroom";

const THEMES = [
  { banner: "#0f766e", bar: "#0d9488" },
  { banner: "#4338ca", bar: "#4f46e5" },
  { banner: "#b45309", bar: "#d97706" },
  { banner: "#be123c", bar: "#e11d48" },
  { banner: "#0369a1", bar: "#0284c7" },
  { banner: "#6d28d9", bar: "#7c3aed" },
];


export function themeFor(subject: string) {
  const i = SUBJECTS.indexOf(subject as (typeof SUBJECTS)[number]);
  const n = i >= 0 ? i : [...subject].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return THEMES[n % THEMES.length];
}
