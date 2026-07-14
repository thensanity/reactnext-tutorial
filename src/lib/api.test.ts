import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "@/lib/api";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("maps paginated quotes and snake_case user_id", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        items: [{ id: 1, text: "Hello", author: "Ada", user_id: 9 }],
        page: 1,
        limit: 5,
        total: 1,
        pages: 1,
      }),
    );

    const page = await api.listQuotes({ page: 1, limit: 5, q: "hello", sort: "newest" });

    expect(page.items[0]).toEqual({
      id: 1,
      text: "Hello",
      author: "Ada",
      userId: 9,
      version: 1,
      canEdit: false,
    });
    expect(page.total).toBe(1);

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/quotes?"),
      expect.objectContaining({
        headers: expect.any(Headers),
      }),
    );
    const url = vi.mocked(fetch).mock.calls[0][0] as string;
    expect(url).toContain("q=hello");
    expect(url).toContain("sort=newest");
  });

  it("sends Bearer token for mine=true", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ items: [], page: 1, limit: 5, total: 0, pages: 0 }),
    );

    await api.listQuotes({ mine: true }, "access-token");

    const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer access-token");
    expect(vi.mocked(fetch).mock.calls[0][0]).toContain("mine=true");
  });

  it("parses error envelope into ApiError", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse(
        {
          error: "Too many requests. Slow down and try again.",
          code: "RATE_LIMITED",
        },
        429,
      ),
    );

    await expect(api.health()).rejects.toMatchObject({
      message: "Too many requests. Slow down and try again.",
      status: 429,
      code: "RATE_LIMITED",
    } satisfies Partial<ApiError>);
  });

  it("returns auth tokens from login including refresh_token", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        access_token: "access",
        refresh_token: "refresh",
        token_type: "bearer",
        user: { id: 1, email: "a@b.com", name: "A" },
      }),
    );

    const tokens = await api.login({ email: "a@b.com", password: "secret12" });
    expect(tokens.access_token).toBe("access");
    expect(tokens.refresh_token).toBe("refresh");
    expect(tokens.user.email).toBe("a@b.com");
    expect(tokens.user.role).toBe("user");
  });

  it("maps can_edit and version from quote payloads", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        id: 3,
        text: "Hi",
        author: "Ada",
        user_id: 1,
        version: 4,
        can_edit: true,
      }),
    );

    const quote = await api.getQuote(3, "tok");
    expect(quote).toEqual({
      id: 3,
      text: "Hi",
      author: "Ada",
      userId: 1,
      version: 4,
      canEdit: true,
    });
  });

  it("posts refresh_token body to /api/auth/refresh", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        access_token: "new-access",
        refresh_token: "new-refresh",
        token_type: "bearer",
        user: { id: 1, email: "a@b.com", name: "A" },
      }),
    );

    await api.refresh("old-refresh");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/refresh"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ refresh_token: "old-refresh" }),
      }),
    );
  });
});
