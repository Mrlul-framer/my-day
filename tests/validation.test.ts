import { describe, expect, it } from "vitest";
import { validateBirthDate, validateProfile } from "@/lib/validation";

const TODAY = "2026-12-14";

describe("birth date validation", () => {
  it("rejects empty, impossible, future and ancient dates", () => {
    expect(validateBirthDate("", TODAY)).toBe("birthRequired");
    expect(validateBirthDate("2025-02-30", TODAY)).toBe("birthNotExist");
    expect(validateBirthDate("2026-12-15", TODAY)).toBe("birthFuture");
    expect(validateBirthDate("1899-12-31", TODAY)).toBe("birthTooOld");
  });

  it("accepts today and ordinary dates", () => {
    expect(validateBirthDate("2026-12-14", TODAY)).toBeNull();
    expect(validateBirthDate("1998-05-20", TODAY)).toBeNull();
  });
});

describe("profile validation", () => {
  it("returns field errors", () => {
    const result = validateProfile({ name: " ", birthDate: "2999-01-01", interests: [] });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBe("nameRequired");
      expect(result.errors.birthDate).toBe("birthFuture");
      expect(result.errors.interests).toBe("interestsRequired");
    }
  });

  it("trims names and accepts a valid profile", () => {
    const result = validateProfile({ name: "  Ali ", birthDate: "1998-05-20", interests: ["science"] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.profile.name).toBe("Ali");
  });
});
