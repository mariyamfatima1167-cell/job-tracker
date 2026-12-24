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
  const [verificationEmail, setVerificationEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        const { error } = await backend.auth.signUp.email({
          email,
          password,
          ...(name ? { name } : {}),
          callbackURL: `${window.location.origin}/`,
        });

        if (error) {
          setErrorMessage(getAuthErrorMessage(error, false));
        } else {
          setVerificationEmail("");
          router.replace("/");
          router.refresh();
          return;
        }
      } else {
        const { error } = await backend.auth.signIn.email({ email, password });

        if (error) {
          setErrorMessage(getAuthErrorMessage(error, true));
          if (error.code === "EMAIL_NOT_VERIFIED") {
            setVerificationEmail(email);
            setNotice("Check your email for a verification link, then try signing in again.");
          }
        } else {
          setVerificationEmail("");
          const { data: profileData, error: profileError } = await backend
            .from("profiles")
            .select("id")
            .limit(1);
          router.replace(!profileError && !profileData?.length ? "/profile/setup" : "/");
          router.refresh();
          return;
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The authentication request failed. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  async function resendVerificationEmail() {
    if (!verificationEmail) return;
    setPending(true);
    setErrorMessage("");
    setNotice("");
    try {
      const { error } = await backend.auth.resendVerificationEmail({
        email: verificationEmail,
        callbackURL: `${window.location.origin}/login`,
      });
      if (error) {
        setErrorMessage(getAuthErrorMessage(error, false));
      } else {
        setNotice("If this address can receive a verification email, check your inbox and spam folder. You can request another link in a minute.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The verification email could not be requested. Please try again.",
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
          <label className="auth-password-label">
            Password
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={8}
              name="password"
              placeholder="At least 8 characters"
              required
              type={showPassword ? "text" : "password"}
            />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="auth-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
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
          {verificationEmail && (
            <button
              className="auth-resend-button"
              disabled={pending}
              onClick={() => void resendVerificationEmail()}
              type="button"
            >
              {pending ? "Sending…" : "Resend verification email"}
            </button>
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
        {!isSignup && (
          <p className="auth-demo-note">
            Want to explore first? Try the demo from the app preview; no password is provided here.
          </p>
        )}
      </section>
      <p className="auth-caption">A little more clarity for the road ahead.</p>
    </main>
  );
}

function getAuthErrorMessage(error: { code?: string; message?: string }, isSignIn: boolean) {
  const code = error.code?.toLowerCase() ?? "";
  const message = error.message?.toLowerCase() ?? "";

  if (code.includes("already") || code.includes("exist") || message.includes("already") || message.includes("exists")) {
    return "An account already exists for this email. Sign in instead or use another email.";
  }
  if (isSignIn && (code.includes("invalid") || code.includes("credential") || message.includes("invalid") || message.includes("password"))) {
    return "Wrong email or password. Check your details and try again.";
  }
  if (code === "email_not_verified") {
    return "This email address still needs verification. Check your inbox for the verification link.";
  }
  return error.message || "We couldn’t complete that request. Please try again.";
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
