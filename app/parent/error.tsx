"use client";

import { State } from "@/components/State";

export default function ErrorPage() {
  return (
    <main className="shell">
      <State title="Parent portal unavailable" tone="error">
        We could not load the family portal. Please refresh or sign in again.
      </State>
    </main>
  );
}
