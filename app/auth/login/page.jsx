"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";
import styles from "../../../assets/styles/auth.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handleMagicLinkLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    try {
      const { error: magicLinkError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (magicLinkError) setError(magicLinkError.message);
      else setMessage("Magic link sent! Check your email to log in.");
    } catch (err) {
      console.error("Magic link error:", err);
      setError("Unexpected error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");

    const supabase = createClient();
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
          queryParams: { access_type: "offline", prompt: "consent" },
        },
      });

      if (error) setError(error.message);
    } catch (err) {
      console.error("Google login failed:", err);
      setError("Google login failed, try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.logoContainer}>
        <Link href="/">
          <span className={styles.logo}>
            My<span className={styles.highlight}>Notes</span>
          </span>
        </Link>
      </div>

      <h1 className={styles.title}>Login</h1>

      {message ? (
        <p style={{ color: "var(--accent-lime)", textAlign: "center" }}>{message}</p>
      ) : (
        <form className={styles.authForm} onSubmit={handleMagicLinkLogin}>
          <label className={styles.label}>
            Email
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button className={styles.button} type="submit" disabled={loading}>
            {loading ? "Sending link..." : "Send Magic Link"}
          </button>

          <div style={{ textAlign: "center", margin: "16px 0" }}>or</div>

          <button
            type="button"
            className={styles.button}
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              width={20}
              height={20}
              style={{ marginRight: "8px" }}
            />
            Continue with Google
          </button>

          <Link href="/auth/signup">
            <p>
              Don't have an account?{" "}
              <span className={styles.link}>Sign up</span>
            </p>
          </Link>
        </form>
      )}
    </>
  );
}