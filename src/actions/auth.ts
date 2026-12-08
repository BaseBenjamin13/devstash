"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { signInSchema } from "@/lib/validations/auth";

interface ActionResult {
  success: boolean;
  error?: string;
}

interface CredentialsSignInInput {
  email: string;
  password: string;
  callbackUrl?: string;
}

export async function signInWithCredentials(
  input: CredentialsSignInInput,
): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    // On success this throws Next's redirect, which must propagate.
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeCallbackUrl(input.callbackUrl),
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        error:
          error.type === "CredentialsSignin"
            ? "Invalid email or password"
            : "Sign in failed. Please try again.",
      };
    }
    throw error;
  }
}

export async function signInWithGitHub(callbackUrl?: string) {
  await signIn("github", { redirectTo: safeCallbackUrl(callbackUrl) });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
