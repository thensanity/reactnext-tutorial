export type AuthFormState = {
  message: string | null;
  error: string | null;
  fields: Record<string, string>;
};

export const initialAuthFormState: AuthFormState = {
  message: null,
  error: null,
  fields: {},
};
