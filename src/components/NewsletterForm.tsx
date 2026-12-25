"use client";

import { useState } from "react";
import styles from "../app/page.module.css";
import { AlertTriangle as IconAlertTriangle, CheckCircle as IconCheckCircle } from '@/components/icons';
import { track } from "@/lib/analytics";

interface Props {
  /** Where the sign-up came from, saved with the subscriber. */
  source?: string;
  formClassName?: string;
  inputClassName?: string;
  buttonClassName?: string;
}

export default function NewsletterForm({
  source = "footer",
  formClassName = styles.footerEmailForm,
  inputClassName = styles.footerEmailInput,
  buttonClassName = styles.footerEmailBtn,
}: Props) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setIsLoading(false);
        return;
      }

      track("sign_up", { method: "newsletter", form: source });
      setSubmitted(true);
    } catch {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{
        padding: "1rem 1.5rem",
        background: "rgba(0, 255, 65, 0.08)",
        border: "1px solid rgba(0, 255, 65, 0.25)",
        borderRadius: "0.75rem",
        color: "#6ee7b7",
        fontWeight: 600,
        fontSize: "0.95rem",
      }}>
        <IconCheckCircle size="1em" className="inline-icon" aria-hidden="true" /> You&apos;re subscribed! Watch your inbox for cybersecurity updates.
      </div>
    );
  }

  return (
    <form className={formClassName} onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Enter your email"
        className={inputClassName}
        aria-label="Your email address"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError("");
        }}
        required
        disabled={isLoading}
      />
      <button type="submit" className={buttonClassName} disabled={isLoading}>
        {isLoading ? "..." : "Subscribe"}
      </button>
      {error && (
        <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "0.5rem", width: "100%" }}>
          <IconAlertTriangle size="1em" className="inline-icon" aria-hidden="true" /> {error}
        </p>
      )}
    </form>
  );
}
