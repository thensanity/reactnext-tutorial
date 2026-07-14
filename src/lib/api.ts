const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ApiUserRole = "user" | "admin";

export type ApiUser = {
  id: number;
  email: string;
  name: string;
  role: ApiUserRole;
};

export type ApiQuote = {
  id: number;
  text: string;
  author: string;
  userId: number | null;
  version: number;
  canEdit: boolean;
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

type UserApiShape = {
  id: number;
  email: string;
  name: string;
  role?: ApiUserRole;
};

type QuoteApiShape = {
  id: number;
  text: string;
  author: string;
  user_id: number | null;
  version?: number;
  can_edit?: boolean;
};

type QuotePageApiShape = {
  items: QuoteApiShape[];
  page: number;
  limit: number;
  total: number;
  pages: number;
};

function mapUser(user: UserApiShape): ApiUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role === "admin" ? "admin" : "user",
  };
}

function mapQuote(quote: QuoteApiShape): ApiQuote {
  return {
    id: quote.id,
    text: quote.text,
    author: quote.author,
    userId: quote.user_id,
    version: quote.version ?? 1,
    canEdit: Boolean(quote.can_edit),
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

  register: async (body: { name: string; email: string; password: string }) => {
    const tokens = await request<AuthTokens & { user: UserApiShape }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { ...tokens, user: mapUser(tokens.user) };
  },

  login: async (body: { email: string; password: string }) => {
    const tokens = await request<AuthTokens & { user: UserApiShape }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { ...tokens, user: mapUser(tokens.user) };
  },

  refresh: async (refreshToken: string) => {
    const tokens = await request<AuthTokens & { user: UserApiShape }>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    return { ...tokens, user: mapUser(tokens.user) };
  },

  me: async (token: string) => {
    const user = await request<UserApiShape>("/api/auth/me", {}, token);
    return mapUser(user);
  },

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

    // Always send token when present so can_edit reflects ownership/admin
    const data = await request<QuotePageApiShape>(`/api/quotes?${params}`, {}, token);
    return {
      items: data.items.map(mapQuote),
      page: data.page,
      limit: data.limit,
      total: data.total,
      pages: data.pages,
    } satisfies ApiQuotePage;
  },

  getQuote: async (id: number, token?: string | null) => {
    const quote = await request<QuoteApiShape>(`/api/quotes/${id}`, {}, token);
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
    body: { text?: string; author?: string; version: number },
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
