"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatZodErrors } from "@/lib/validations/quote";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { AuthFormState } from "@/app/auth/auth-form-state";

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: null,
      error: "Validation failed.",
      fields: formatZodErrors(parsed.error),
    };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return {
      message: null,
      error: "An account with that email already exists.",
      fields: { email: "Email is already taken." },
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
    },
    select: { id: true, email: true, name: true },
  });

  const token = await createSessionToken(user);
  await setSessionCookie(token);
  redirect("/quotes");
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: null,
      error: "Validation failed.",
      fields: formatZodErrors(parsed.error),
    };
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return {
      message: null,
      error: "Invalid email or password.",
      fields: {},
    };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!valid) {
    return {
      message: null,
      error: "Invalid email or password.",
      fields: {},
    };
  }

  const token = await createSessionToken({
    id: user.id,
    email: user.email,
    name: user.name,
  });
  await setSessionCookie(token);
  redirect("/quotes");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/");
}
