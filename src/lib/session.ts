import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "session";

export type SessionUser = {
  id: number;
  email: string;
  name: string;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is missing. Add it to your .env file.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser) {
  return new SignJWT({
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const id = Number(payload.sub);

    if (!Number.isInteger(id) || typeof payload.email !== "string" || typeof payload.name !== "string") {
      return null;
    }

    return {
      id,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}
