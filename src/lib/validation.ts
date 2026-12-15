import { z } from "zod";
import { calcAge } from "./age";
import { isValidDayKey, todayKey } from "./dayKey";
import { INTEREST_IDS } from "./interests";
import type { DayKey, Profile } from "./types";

export const MIN_BIRTH_DATE = "1900-01-01";
export const MAX_AGE = 120;

export type ErrorCode =
  | "nameRequired"
  | "nameTooLong"
  | "birthRequired"
  | "birthNotExist"
  | "birthFuture"
  | "birthTooOld"
  | "ageTooHigh"
  | "interestsRequired";

export function validateBirthDate(
  value: string,
  today: DayKey = todayKey(),
): ErrorCode | null {
  if (!value) return "birthRequired";
  if (!isValidDayKey(value)) return "birthNotExist";
  if (value > today) return "birthFuture";
  if (value < MIN_BIRTH_DATE) return "birthTooOld";
  if (calcAge(value, today) > MAX_AGE) return "ageTooHigh";
  return null;
}

export const profileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "nameRequired")
      .max(40, "nameTooLong"),
    birthDate: z.string(),
    interests: z.array(z.enum(INTEREST_IDS)).min(1, "interestsRequired"),
  })
  .superRefine((value, ctx) => {
    const code = validateBirthDate(value.birthDate);
    if (code) {
      ctx.addIssue({ code: "custom", path: ["birthDate"], message: code });
    }
  });

export type ProfileErrors = Partial<Record<"name" | "birthDate" | "interests", ErrorCode>>;

export type ProfileResult =
  | { ok: true; profile: Profile }
  | { ok: false; errors: ProfileErrors };

export function validateProfile(input: unknown): ProfileResult {
  const result = profileSchema.safeParse(input);
  if (result.success) {
    return { ok: true, profile: result.data };
  }
  const errors: ProfileErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if ((key === "name" || key === "birthDate" || key === "interests") && !errors[key]) {
      errors[key] = issue.message as ErrorCode;
    }
  }
  return { ok: false, errors };
}
