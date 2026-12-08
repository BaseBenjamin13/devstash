"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { toast } from "@/hooks/use-toast";

// Shown on /sign-in after a successful registration (`?registered=1`).
// Fires from the sign-in page itself so it's visible after the redirect,
// then drops the param so a refresh doesn't show it again.
export function RegisteredToast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shown = useRef(false);

  useEffect(() => {
    // Guards against Strict Mode running the effect twice in development.
    if (shown.current) return;
    shown.current = true;

    toast({
      title: "Account created successfully! You can now sign in",
      variant: "success",
    });

    const params = new URLSearchParams(searchParams.toString());
    params.delete("registered");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  return null;
}
