"use server";

import { createAuthSession, destroySession } from "@/lib/auth";
import { hashUserPassword, verifyPassword } from "@/lib/hash";
import { createUser, getUserByEmail } from "@/lib/user";
import { redirect } from "next/navigation";

type SignupErrorsType = {
  email?: string;
  password?: string;
};

export type SignupState = {
  errors: SignupErrorsType;
  success: boolean;
};

// const initialState: SignupState = { errors: {}, success: false };

export async function signup(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const email = formData.get("email");
  const password = formData.get("password");

  const errors: SignupErrorsType = {};

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (typeof email !== "string" || !emailRegex.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (typeof password !== "string" || password.trim().length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      errors,
      success: false,
    };
  }

  const hashedPassword = await hashUserPassword(password as string);
  try {
    const id = createUser(email as string, hashedPassword);
    await createAuthSession(id);
    return { errors: {}, success: true };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return {
        errors: {
          email:
            "It seems like an account for the chosen email already exists.",
        },
        success: false,
      };
    }
    throw error;
  }
}

export async function login(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (!email || !password || typeof password !== "string")
    return {
      errors: {
        email: "Invalid credentials.",
      },
      success: false,
    };

  const existingUser = getUserByEmail(email);

  if (!existingUser) {
    return {
      errors: {
        email: "Could not authenticate user, please check your credentials.",
      },
      success: false,
    };
  }

  const isValidPassword = verifyPassword(existingUser.password, password);

  if (!isValidPassword) {
    return {
      errors: {
        password: "Could not authenticate user, please check your credentials.",
      },
      success: false,
    };
  }

  await createAuthSession(existingUser.id);
  return { errors: {}, success: true };
}

export async function auth(
  mode: "login" | "signup",
  prevState: SignupState,
  formData: FormData
) {
  if (mode === "login") {
    return login(prevState, formData);
  }
  return signup(prevState, formData);
}

export async function logout() {
  await destroySession();
  redirect("/");
}
