"use client";

import { useSyncExternalStore } from "react";

import type { ToastVariant } from "@/components/ui/toast";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

export interface ToastItem extends ToastOptions {
  id: number;
  open: boolean;
}

// Long enough for the close animation to finish before the toast unmounts.
const REMOVE_DELAY_MS = 300;

let toasts: ToastItem[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function setToasts(next: ToastItem[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The server snapshot must be a stable reference, or React warns about an infinite loop.
const EMPTY_TOASTS: ToastItem[] = [];
const getSnapshot = () => toasts;
const getServerSnapshot = () => EMPTY_TOASTS;

// Module-level store so `toast()` can be called from anywhere on the client,
// and the toast survives client-side navigation (the Toaster lives in the root layout).
export function toast(options: ToastOptions) {
  setToasts([...toasts, { ...options, id: nextId++, open: true }]);
}

export function dismissToast(id: number) {
  setToasts(toasts.map((t) => (t.id === id ? { ...t, open: false } : t)));
  setTimeout(() => setToasts(toasts.filter((t) => t.id !== id)), REMOVE_DELAY_MS);
}

export function useToasts() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
