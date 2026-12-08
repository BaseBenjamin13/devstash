"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";

import { signInWithCredentials, signInWithGitHub } from "@/actions/auth";
import { FormAlert } from "@/components/auth/form-alert";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { signInSchema } from "@/lib/validations/auth";

type FieldErrors = Partial<Record<"email" | "password", string>>;

interface SignInFormProps {
  callbackUrl?: string;
  initialError?: string;
  notice?: string;
}

export function SignInForm({ callbackUrl, initialError, notice }: SignInFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState(initialError);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      const errors = z.flattenError(parsed.error).fieldErrors;
      setFieldErrors({ email: errors.email?.[0], password: errors.password?.[0] });
      return;
    }

    setFieldErrors({});
    setFormError(undefined);
    startTransition(async () => {
      const result = await signInWithCredentials({ ...parsed.data, callbackUrl });
      if (!result.success) setFormError(result.error);
    });
  }

  return (
    <div className="space-y-4">
      {notice && !formError && <FormAlert variant="success" message={notice} />}
      {formError && <FormAlert variant="error" message={formError} />}

      <form action={signInWithGitHub.bind(null, callbackUrl)}>
        <Button type="submit" variant="outline" className="h-9 w-full">
          Sign in with GitHub
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={fieldErrors.email}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={fieldErrors.password}
        />
        <Button type="submit" className="h-9 w-full" disabled={isPending}>
          {isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-foreground hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
