/** Hidden box that only bots fill in. */
export const HONEYPOT = "company_website";

export type FieldError = "required" | "invalidEmail";
export type FormResult<F extends string> =
  | { status: "sent" | "limited" | "failed" }
  | { status: "invalid"; errors: Partial<Record<F, FieldError>> };

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
