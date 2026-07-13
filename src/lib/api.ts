const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ApiUser = {
  id: number;
  email: string;
  name: string;
};

export type ApiQuote = {
  id: number;
  text: string;
  author: string;
  userId: number | null;
};

export type QuoteSort =
  | "id_asc"
  | "id_desc"
  | "author_asc"
  | "author_desc"
  | "newest"
  | "oldest";

export const QUOTE_SORT_OPTIONS: { value: QuoteSort; label: string }[] = [
  { value: "id_asc", label: "ID ↑" },
  { value: "id_desc", label: "ID ↓" },
  { value: "author_asc", label: "Author A–Z" },
  { value: "author_desc", label: "Author Z–A" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

export type ApiQuotePage = {
  items: ApiQuote[];
  page: number;
  limit: number;
  total: number;
  pages: number;
};

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  user: ApiUser;
};

type QuoteApiShape = {
  id: number;
  text: string;
  author: string;
  user_id: number | null;
};

type QuotePageApiShape = {
  items: QuoteApiShape[];
  page: number;
  limit: number;
  total: number;
  pages: number;
};

function mapQuote(quote: QuoteApiShape): ApiQuote {
  return {
    id: quote.id,
    text: quote.text,
    author: quote.author,
    userId: quote.user_id,
  };
}

export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;
  code: string | null;

  constructor(
    message: string,
    status: number,
    fields: Record<string, string> = {},
    code: string | null = null,
  ) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let message = "Request failed";
  let fields: Record<string, string> = {};
  let code: string | null = null;

  try {
    const data = await response.json();

    if (typeof data.error === "string") {
      message = data.error;
      if (data.fields && typeof data.fields === "object") {
        fields = data.fields;
      }
      if (typeof data.code === "string") {
        code = data.code;
      }
    } else if (typeof data.detail === "string") {
      message = data.detail;
    } else if (data.detail && typeof data.detail === "object") {
      message = data.detail.error ?? message;
      fields = data.detail.fields ?? {};
      code = data.detail.code ?? null;
    } else if (Array.isArray(data.detail)) {
      message = data.detail[0]?.msg ?? message;
    }
  } catch {
    // ignore JSON parse errors
  }

  return new ApiError(message, response.status, fields, code);
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; backend: string }>("/api/health"),

  register: (body: { name: string; email: string; password: string }) =>
    request<AuthTokens>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<AuthTokens>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  refresh: (refreshToken: string) =>
    request<AuthTokens>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    }),

  me: (token: string) => request<ApiUser>("/api/auth/me", {}, token),

  listQuotes: async (
    opts: {
      page?: number;
      limit?: number;
      q?: string;
      mine?: boolean;
      sort?: QuoteSort;
    } = {},
    token?: string | null,
  ) => {
    const page = opts.page ?? 1;
    const limit = opts.limit ?? 5;
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sort: opts.sort ?? "id_asc",
    });
    const term = opts.q?.trim();
    if (term) params.set("q", term);
    if (opts.mine) params.set("mine", "true");

    const data = await request<QuotePageApiShape>(
      `/api/quotes?${params}`,
      {},
      opts.mine ? token : null,
    );
    return {
      items: data.items.map(mapQuote),
      page: data.page,
      limit: data.limit,
      total: data.total,
      pages: data.pages,
    } satisfies ApiQuotePage;
  },

  getQuote: async (id: number) => {
    const quote = await request<QuoteApiShape>(`/api/quotes/${id}`);
    return mapQuote(quote);
  },

  createQuote: async (body: { text: string; author: string }, token: string) => {
    const quote = await request<QuoteApiShape>(
      "/api/quotes",
      { method: "POST", body: JSON.stringify(body) },
      token,
    );
    return mapQuote(quote);
  },

  updateQuote: async (
    id: number,
    body: { text?: string; author?: string },
    token: string,
  ) => {
    const quote = await request<QuoteApiShape>(
      `/api/quotes/${id}`,
      { method: "PATCH", body: JSON.stringify(body) },
      token,
    );
    return mapQuote(quote);
  },

  deleteQuote: (id: number, token: string) =>
    request<void>(`/api/quotes/${id}`, { method: "DELETE" }, token),
};

export { API_URL };
