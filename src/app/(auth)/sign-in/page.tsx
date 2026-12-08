import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Sign in · DevStash" };

// Auth.js redirects here with `?error=<code>` when an OAuth sign-in fails.
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "An account with this email already exists. Sign in with the method you used originally.",
  AccessDenied: "Access was denied. Please try again.",
};
const DEFAULT_AUTH_ERROR = "Sign in failed. Please try again.";

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const errorCode = firstParam(params.error);
  const initialError = errorCode
    ? (AUTH_ERROR_MESSAGES[errorCode] ?? DEFAULT_AUTH_ERROR)
    : undefined;
  const notice = firstParam(params.registered)
    ? "Account created. Sign in to continue."
    : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Welcome back to DevStash.</CardDescription>
      </CardHeader>
      <CardContent>
        <SignInForm
          callbackUrl={firstParam(params.callbackUrl)}
          initialError={initialError}
          notice={notice}
        />
      </CardContent>
    </Card>
  );
}
