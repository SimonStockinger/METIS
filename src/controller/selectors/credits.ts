export type CreditRange = { min: number; max: number };

/**
 * Parses a category's required-credits text: "18" → 18..18,
 * "38 - 45" → 38..45. Returns null for empty or unparseable text.
 */
export function parseCreditRange(text: string): CreditRange | null {
    const match = text.trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?$/);
    if (!match) return null;
    const min = Number(match[1].replace(",", "."));
    const max = match[2] ? Number(match[2].replace(",", ".")) : min;
    return min <= max ? { min, max } : null;
}

export type CreditStatus = "under" | "met" | "over";

/** Where `ects` falls relative to a required range. */
export function creditStatus(ects: number, range: CreditRange): CreditStatus {
    if (ects < range.min) return "under";
    if (ects > range.max) return "over";
    return "met";
}
