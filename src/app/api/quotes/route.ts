import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addQuote, getQuotes } from "@/lib/quotes";
import {
  createQuoteSchema,
  formatZodErrors,
} from "@/lib/validations/quote";

export async function GET() {
  const quotes = await getQuotes();
  return NextResponse.json(quotes);
}

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createQuoteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fields: formatZodErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const quote = await addQuote({ ...parsed.data, userId: user.id });
  return NextResponse.json(quote, { status: 201 });
}
