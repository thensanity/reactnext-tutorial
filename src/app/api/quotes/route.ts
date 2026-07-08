import { NextResponse } from "next/server";
import { addQuote, getQuotes } from "@/lib/quotes";

export async function GET() {
  const quotes = await getQuotes();
  return NextResponse.json(quotes);
}

export async function POST(request: Request) {
  const body = await request.json();
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";

  if (!text || !author) {
    return NextResponse.json(
      { error: "Both quote text and author are required." },
      { status: 400 },
    );
  }

  const quote = await addQuote({ text, author });
  return NextResponse.json(quote, { status: 201 });
}
