// The two spaces one Cada Menudo account opens: the business app and the personal one.
export type Space = "business" | "personal";

const REMEMBERED_SPACE_KEY = "cm-remembered-space";
const USER_NAME_KEY = "cm-user-name";
const USER_EMAIL_KEY = "cm-user-email";

export function spacePath(space: Space): "/" | "/personal" {
  return space === "business" ? "/" : "/personal";
}

/** Where sign-in lands: straight in the remembered space, otherwise the space picker. */
export function entryPathAfterLogin(remembered: Space | null): "/" | "/personal" | "/espacios" {
  return remembered ? spacePath(remembered) : "/espacios";
}

export function readRememberedSpace(): Space | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(REMEMBERED_SPACE_KEY);
  return value === "business" || value === "personal" ? value : null;
}

export function rememberSpace(space: Space | null) {
  if (space) window.localStorage.setItem(REMEMBERED_SPACE_KEY, space);
  else window.localStorage.removeItem(REMEMBERED_SPACE_KEY);
}

export function readUserName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(USER_NAME_KEY) ?? "";
}

export function saveUserName(name: string) {
  const trimmed = name.trim();
  if (trimmed) window.localStorage.setItem(USER_NAME_KEY, trimmed);
}

export function readUserEmail(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(USER_EMAIL_KEY) ?? "";
}

export function saveUserEmail(email: string) {
  const trimmed = email.trim();
  if (trimmed) window.localStorage.setItem(USER_EMAIL_KEY, trimmed);
  else window.localStorage.removeItem(USER_EMAIL_KEY);
}

/** The live Cada Menudo Personal web app, opened from the Personal space. */
export const PERSONAL_APP_URL = "https://cadamenudo.com/login";
