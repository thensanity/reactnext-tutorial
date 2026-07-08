export type Quote = {
  id: number;
  text: string;
  author: string;
};

const quotes: Quote[] = [
  { id: 1, text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { id: 2, text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { id: 3, text: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
  { id: 4, text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { id: 5, text: "React makes it painless to create interactive UIs.", author: "React docs" },
  { id: 6, text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
];

export async function getQuotes(): Promise<Quote[]> {
  // Simulate network delay so loading states are easier to demo later
  await new Promise((resolve) => setTimeout(resolve, 300));
  return quotes;
}

export async function getQuoteById(id: number): Promise<Quote | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return quotes.find((quote) => quote.id === id);
}

export async function addQuote(input: {
  text: string;
  author: string;
}): Promise<Quote> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const quote: Quote = {
    id: Date.now(),
    text: input.text,
    author: input.author,
  };

  quotes.push(quote);
  return quote;
}
