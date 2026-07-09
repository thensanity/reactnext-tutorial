"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addQuote, deleteQuote } from "@/lib/quotes";
import {
  createQuoteSchema,
  formatZodErrors,
} from "@/lib/validations/quote";
import type { CreateQuoteState } from "@/app/quotes/quote-form-state";

export async function createQuoteAction(
  _prevState: CreateQuoteState,
  formData: FormData,
): Promise<CreateQuoteState> {
  let user;

  try {
    user = await requireUser();
  } catch {
    return {
      message: null,
      error: "You must be signed in to add a quote.",
      fields: {},
    };
  }

  const parsed = createQuoteSchema.safeParse({
    text: formData.get("text"),
    author: formData.get("author"),
  });

  if (!parsed.success) {
    return {
      message: null,
      error: "Validation failed.",
      fields: formatZodErrors(parsed.error),
    };
  }

  try {
    await addQuote({ ...parsed.data, userId: user.id });
    revalidatePath("/quotes");
    revalidatePath("/quotes/[id]", "page");

    return {
      message: "Quote added! Click it in the list below to open its page.",
      error: null,
      fields: {},
    };
  } catch {
    return {
      message: null,
      error: "Failed to add quote. Please try again.",
      fields: {},
    };
  }
}

export async function deleteQuoteAction(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id)) {
    return;
  }

  const deleted = await deleteQuote(id, user.id);

  if (!deleted) {
    throw new Error("You can only delete quotes you created.");
  }

  revalidatePath("/quotes");
  revalidatePath(`/quotes/${id}`);
}
