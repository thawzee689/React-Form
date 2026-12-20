import type { LoginValues, RegisterValues } from "../schemas/auth";

export type User = { id: string; name: string; email: string };
export type AuthResult = { user: User; token: string };

type StoredUser = User & { salt: string; passwordHash: string };

const USERS_KEY = "classroom_users";
const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

const readUsers = (): StoredUser[] => JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]");
const writeUsers = (u: StoredUser[]) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const publicUser = ({ salt: _s, passwordHash: _h, ...user }: StoredUser): User => user;

async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100_000 },
    key,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function makeToken(userId: string) {
  const payload = { sub: userId, exp: Date.now() + TOKEN_LIFETIME_MS };
  return `mock.${btoa(JSON.stringify(payload))}.signature`;
}

/** Returns the user id inside a valid, unexpired token, otherwise null. */
export function readToken(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp > Date.now() ? (payload.sub as string) : null;
  } catch {
    return null;
  }
}

export function getUserName(id: string): string {
  return readUsers().find((u) => u.id === id)?.name ?? "Unknown";
}

export async function registerUser(values: RegisterValues): Promise<AuthResult> {
  await delay();
  const users = readUsers();
  const email = values.email.toLowerCase();
  if (users.some((u) => u.email === email)) {
    throw new Error("An account with this email already exists");
  }
  const salt = crypto.randomUUID();
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: values.name.trim(),
    email,
    salt,
    passwordHash: await hashPassword(values.password, salt),
  };
  writeUsers([...users, user]);
  return { user: publicUser(user), token: makeToken(user.id) };
}

export async function loginUser(values: LoginValues): Promise<AuthResult> {
  await delay();
  const user = readUsers().find((u) => u.email === values.email.toLowerCase());
  const ok = user && (await hashPassword(values.password, user.salt)) === user.passwordHash;
  if (!user || !ok) throw new Error("Email or password is incorrect");
  return { user: publicUser(user), token: makeToken(user.id) };
}

export async function fetchMe(token: string): Promise<User> {
  await delay(250);
  const id = readToken(token);
  const user = id && readUsers().find((u) => u.id === id);
  if (!user) throw new Error("Session expired. Log in again.");
  return publicUser(user);
}
