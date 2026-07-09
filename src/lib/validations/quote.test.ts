import { describe, expect, it } from "vitest";
import {
  createQuoteSchema,
  formatZodErrors,
} from "@/lib/validations/quote";

describe("createQuoteSchema", () => {
  it("accepts a valid quote", () => {
    const result = createQuoteSchema.safeParse({
      text: "  Keep it simple.  ",
      author: "  Ada  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        text: "Keep it simple.",
        author: "Ada",
      });
    }
  });

  it("rejects empty fields", () => {
    const result = createQuoteSchema.safeParse({
      text: "   ",
      author: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = formatZodErrors(result.error);
      expect(fields.text).toBe("Quote is required.");
      expect(fields.author).toBe("Author is required.");
    }
  });

  it("rejects text longer than 500 characters", () => {
    const result = createQuoteSchema.safeParse({
      text: "a".repeat(501),
      author: "Tester",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = formatZodErrors(result.error);
      expect(fields.text).toMatch(/500 characters/i);
    }
  });
});
