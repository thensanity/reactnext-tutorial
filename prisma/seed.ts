import { PrismaClient } from "@prisma/client";

const seedQuotes = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "React makes it painless to create interactive UIs.", author: "React docs" },
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
];

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.quote.count();

  if (count === 0) {
    await prisma.quote.createMany({ data: seedQuotes });
    console.log(`Seeded ${seedQuotes.length} quotes.`);
    return;
  }

  console.log(`Database already has ${count} quotes — skipping seed.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
