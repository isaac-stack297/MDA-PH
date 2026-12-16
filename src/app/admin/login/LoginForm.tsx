"use client";
import { useActionState } from "react";
import { login } from "../actions";
import { btnPrimary, Field, input, Notice } from "@/components/admin/ui";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      {state?.error && <Notice kind="error">{state.error}</Notice>}
      <Field label="Email"><input name="email" type="email" autoComplete="username" required className={input} /></Field>
      <Field label="Password"><input name="password" type="password" autoComplete="current-password" required className={input} /></Field>
      <button className={`${btnPrimary} w-full`} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
