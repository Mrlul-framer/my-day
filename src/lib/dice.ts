import { randomInt } from "./random";

export const DICE_SIDES = [4, 6, 8, 10, 12, 20] as const;
export const DICE_HISTORY_LIMIT = 10;

export function rollDie(sides: number): number {
  return randomInt(sides) + 1;
}

export type WinTier = "max" | "near" | null;

export function winTier(result: number, sides: number): WinTier {
  if (result === sides) return "max";
  if (result === sides - 1 && sides > 2) return "near";
  return null;
}
