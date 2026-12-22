"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { backend } from "../lib/backend-client";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const isSignup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrorMessage("");
    setNotice("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      if (isSignup) {
        const name = String(formData.get("name") ?? "").trim();
        const { data, error } = await backend.auth.signUp.email({
          email,
          password,
          ...(name ? { name } : {}),
        });

        if (error) {
          setErrorMessage(error.message);
        } else if (data.session) {
          router.replace("/");
          router.refresh();
          return;
        } else {
          setNotice(
            "Your account was created. Check your email to verify it, then sign in.",
          );
        }
      } else {
        const { error } = await backend.auth.signIn.email({ email, password });

        if (error) {
          setErrorMessage(error.message);
        } else {
          router.replace("/");
          router.refresh();
          return;
        }
      }
    } catch {
      setErrorMessage(
        "We couldn’t reach the local authentication service. Make sure it is running and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="brand auth-brand" href="/" aria-label="Trackwise home">
          <span className="brand-mark">t.</span>
          <span>
            track<span className="brand-light">wise</span>
          </span>
        </Link>
        <div className="auth-eyebrow">YOUR NEXT CHAPTER</div>
        <h1 id="auth-title">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Keep every opportunity organized in one place."
            : "Sign in to pick up where you left off."}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isSignup && (
            <label>
              Name <span>(optional)</span>
              <input
                autoComplete="name"
                name="name"
                placeholder="Your name"
                type="text"
              />
            </label>
          )}
          <label>
            Email address
            <input
              autoComplete="email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={8}
              name="password"
              placeholder="At least 8 characters"
              required
              type="password"
            />
          </label>
          {errorMessage && (
            <p className="auth-message auth-error" role="alert">
              {errorMessage}
            </p>
          )}
          {notice && (
            <p className="auth-message auth-notice" role="status">
              {notice}
            </p>
          )}
          <button className="primary-button auth-submit" disabled={pending}>
            {pending
              ? isSignup
                ? "Creating account…"
                : "Signing in…"
              : isSignup
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to Trackwise?"}{" "}
          <Link href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
      <p className="auth-caption">A little more clarity for the road ahead.</p>
    </main>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      const { error } = await backend.auth.signOut();
      if (error) return;
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      className="signout-button"
      disabled={pending}
      onClick={signOut}
      type="button"
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
