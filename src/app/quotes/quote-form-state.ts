export type CreateQuoteState = {
  message: string | null;
  error: string | null;
  fields: Record<string, string>;
};

export const initialCreateQuoteState: CreateQuoteState = {
  message: null,
  error: null,
  fields: {},
};
