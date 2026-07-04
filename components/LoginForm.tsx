"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("parent.tan@example.com");
  const [password, setPassword] = useState("swimtest123");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    const supabase = createClient();
    let result;

    try {
      result = await Promise.race([
        supabase.auth.signInWithPassword({
          email,
          password,
        }),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error("Sign-in timed out. Please try again.")), 15000);
        }),
      ]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
      setIsSubmitting(false);
      return;
    }

    const { error } = result;

    if (error) {
      setMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    router.replace(searchParams.get("next") ?? "/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <label className="field">
        <span className="eyebrow">Email</span>
        <input
          autoComplete="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>

      <label className="field">
        <span className="eyebrow">Password</span>
        <input
          autoComplete="current-password"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </label>

      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>

      {message ? <p className="message error">{message}</p> : null}
    </form>
  );
}
