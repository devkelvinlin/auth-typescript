"use client";

import { SignupState } from "@/actions/auth-actions";
import { authWrapper } from "@/lib/auth-wrapper";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

type AuthFormProps = {
  mode: "login" | "signup";
};

const initialState: SignupState = { errors: {}, success: false };

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [formState, formAction] = useActionState(
    authWrapper(mode),
    initialState
  );

  useEffect(() => {
    if (formState.success) {
      router.push("/training");
    }
  }, [formState.success, router]);

  return (
    <form id="auth-form" action={formAction}>
      <div>
        <img src="/images/auth-icon.jpg" alt="A lock icon" />
      </div>
      <p>
        <label htmlFor="email">Email</label>
        <input type="email" name="email" id="email" />
      </p>
      <p>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" id="password" />
      </p>
      {formState.errors && (
        <ul id="form-errors">
          {Object.entries(formState.errors).map(([field, message]) => (
            <li key={field}>{message}</li>
          ))}
        </ul>
      )}
      <p>
        <button type="submit">
          {mode === "login" ? "Login" : "Create Account"}
        </button>
      </p>
      <p>
        {mode === "login" && (
          <Link href="/?mode=signup">Create an account.</Link>
        )}
        {mode === "signup" && (
          <Link href="/?mode=login">Login with existing account.</Link>
        )}
      </p>
    </form>
  );
}
