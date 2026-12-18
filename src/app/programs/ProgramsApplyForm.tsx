"use client";

import { useState } from "react";
import { CheckCircle2, Send, ShieldCheck, WhatsappLogo } from "@/components/icons";
import { WhatsAppLink } from "@/components/WhatsApp";
import styles from "./programs.module.css";
import { track } from "@/lib/analytics";

/**
 * Quick application form on /programs. Submits to the same /api/apply
 * endpoint as the full /apply page, which stores the application and sends
 * the confirmation + admin notification emails.
 */
export default function ProgramsApplyForm({ whatsappMessage }: { whatsappMessage: string }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState("");
  const [programName, setProgramName] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("submitting");
    setError("");

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          email: form.get("email"),
          phone: form.get("phone"),
          program: form.get("program"),
          skillLevel: form.get("skillLevel"),
          motivation: form.get("motivation"),
          source: "Programs page form",
          newsletter: form.get("newsletter") === "on",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "We couldn't submit your application. Please try again.");
        setStatus("idle");
        return;
      }
      setProgramName(data.program || "");
      track("generate_lead", { form: "programs_apply", program: data.program || form.get("program") });
      setStatus("done");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className={styles.applySuccess} role="status">
        <CheckCircle2 size={48} aria-hidden="true" />
        <h3>Application received</h3>
        <p>
          Thanks for applying{programName ? ` to the ${programName}` : ""}. We&apos;ve sent a confirmation to your
          email, and our admissions team will get back to you within 48 hours.
        </p>
        <WhatsAppLink message={whatsappMessage} source="programs_apply_success" className={styles.whatsappInline}>
          <WhatsappLogo size={16} aria-hidden="true" /> Want a faster answer? Message admissions on WhatsApp
        </WhatsAppLink>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form className={styles.applyForm} onSubmit={handleSubmit}>
      <div className={styles.formRow}>
        <div className={styles.inputGroup}>
          <label htmlFor="pa-fullName">Full Name *</label>
          <input id="pa-fullName" name="fullName" type="text" placeholder="Enter your full name" autoComplete="name" maxLength={100} required />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="pa-email">Email *</label>
          <input id="pa-email" name="email" type="email" placeholder="your@email.com" autoComplete="email" required />
        </div>
      </div>
      <div className={styles.formRow}>
        <div className={styles.inputGroup}>
          <label htmlFor="pa-phone">Phone *</label>
          <input id="pa-phone" name="phone" type="tel" placeholder="+234 XXX XXX XXXX" autoComplete="tel" maxLength={30} required />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="pa-program">Select Program *</label>
          <select id="pa-program" name="program" required defaultValue="">
            <option value="" disabled>Choose a program...</option>
            <option value="AI-Powered Cybersecurity">Learn AI Powered Cybersecurity in 6 Weeks</option>
            <option value="AI Security and Reverse Vulnerability">AI Security and Reverse Vulnerability</option>
            <option value="16-Week Professional">16-Week Professional Programme</option>
            <option value="Corporate Training">Corporate Training</option>
            <option value="Not Sure Yet">Not sure yet</option>
          </select>
        </div>
      </div>
      <div className={styles.inputGroup}>
        <label htmlFor="pa-skillLevel">Current Experience Level *</label>
        <select id="pa-skillLevel" name="skillLevel" required defaultValue="">
          <option value="" disabled>Select your experience...</option>
          <option value="Complete Beginner">No IT experience (Complete Beginner)</option>
          <option value="Some IT Background">Some IT experience, new to security</option>
          <option value="IT Professional">IT Professional looking to specialize</option>
        </select>
      </div>
      <div className={styles.inputGroup}>
        <label htmlFor="pa-motivation">Why do you want to learn cybersecurity? *</label>
        <textarea
          id="pa-motivation"
          name="motivation"
          rows={4}
          maxLength={3000}
          placeholder="Tell us about your goals and what motivates you to pursue a career in cybersecurity..."
          required
        />
      </div>
      <label style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.9rem", lineHeight: 1.5, color: "var(--color-text-secondary, #cbd5e1)", margin: "0.25rem 0 1rem", cursor: "pointer" }}>
        <input type="checkbox" name="newsletter" style={{ marginTop: "0.25rem", accentColor: "#c3151c" }} />
        <span>Send me the free Elitech Hub newsletter every two weeks (one lesson, one thing to try, new articles). Unsubscribe any time.</span>
      </label>
      {error && (
        <p className={styles.applyError} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={`premium-button w-full ${styles.submitBtn}`} disabled={submitting}>
        {submitting ? "Submitting..." : <>Submit Application <Send size={18} /></>}
      </button>
      <p className={styles.secureText}>
        <ShieldCheck size={14} /> Your information is secure and will never be shared.
      </p>
    </form>
  );
}
