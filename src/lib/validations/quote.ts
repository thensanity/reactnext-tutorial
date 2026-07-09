import { z } from "zod";

export const createQuoteSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Quote is required.")
    .max(500, "Quote must be 500 characters or less."),
  author: z
    .string()
    .trim()
    .min(1, "Author is required.")
    .max(100, "Author must be 100 characters or less."),
});

export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (typeof field === "string" && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}
