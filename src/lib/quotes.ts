export type Quote = {
  id: number;
  text: string;
  author: string;
  userId: number | null;
};

export async function getQuotes(): Promise<Quote[]> {
  const { prisma } = await import("@/lib/prisma");

  return prisma.quote.findMany({
    orderBy: { id: "asc" },
    select: { id: true, text: true, author: true, userId: true },
  });
}

export async function getQuoteById(id: number): Promise<Quote | undefined> {
  const { prisma } = await import("@/lib/prisma");

  const quote = await prisma.quote.findUnique({
    where: { id },
    select: { id: true, text: true, author: true, userId: true },
  });

  return quote ?? undefined;
}

export async function addQuote(input: {
  text: string;
  author: string;
  userId: number;
}): Promise<Quote> {
  const { prisma } = await import("@/lib/prisma");

  return prisma.quote.create({
    data: input,
    select: { id: true, text: true, author: true, userId: true },
  });
}

export async function deleteQuote(id: number, userId: number): Promise<boolean> {
  const { prisma } = await import("@/lib/prisma");

  const quote = await prisma.quote.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!quote || quote.userId !== userId) {
    return false;
  }

  await prisma.quote.delete({ where: { id } });
  return true;
}
