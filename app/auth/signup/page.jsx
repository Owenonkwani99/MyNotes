"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";
import styles from "../../../assets/styles/auth.module.css";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);

  useEffect(() => {
    if (confirmPassword.length > 0) {
      setPasswordMatch(password === confirmPassword);
    } else {
      setPasswordMatch(true);
    }
  }, [password, confirmPassword]);

  const sanitizeUsername = (name) =>
    name.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().substring(0, 20);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!passwordMatch) {
      setError("Passwords do not match");
      return;
    }

    const cleanUsername = sanitizeUsername(username);
    if (!cleanUsername) {
      setError("Username must contain letters or numbers");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username: cleanUsername },
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (signUpError) throw signUpError;

      setVerificationSent(true);
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError("");

    const supabase = createClient();
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(err.message || "Google signup failed. Please try again.");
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

      <h1 className={styles.title}>Sign Up</h1>

      {verificationSent ? (
        <div className={styles.success}>
          <p>✅ Check your email for the verification link to complete signup.</p>
        </div>
      ) : (
        <form className={styles.authFormSignup} onSubmit={handleSignup}>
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
          <label className={styles.label}>
            Username
            <input
              className={styles.input}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Letters and numbers only"
              required
            />
          </label>
          <label className={styles.label}>
            Password
            <input
              className={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
            />
          </label>
          <label className={styles.label}>
            Confirm Password
            <input
              className={styles.input}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              style={{
                borderColor: passwordMatch ? "#ccc" : "#dc2626",
              }}
            />
            {!passwordMatch && (
              <span className={styles.error}>Passwords do not match</span>
            )}
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button 
            className={styles.button} 
            type="submit" 
            disabled={loading || !passwordMatch}
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>

          <button
            type="button"
            className={styles.button}
            onClick={handleGoogleSignUp}
            disabled={loading}
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              width={20}
              height={20}
              style={{ marginRight: "8px" }}
            />
            Use Google
          </button>

          <Link href="/auth/login">
            <p>
              Already have an account?{" "}
              <span className={styles.link}>Log in</span>
            </p>
          </Link>
        </form>
      )}
    </>
  );
}