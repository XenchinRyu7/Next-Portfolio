"use client";

import { useState } from "react";
import clsx from "clsx";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [kind, setKind] = useState<string>("Fullstack");

  const options = [
    "Mobile",
    "Fullstack",
    "Game",
    "AI / Agent",
    "Automation",
    "Other",
  ];

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setStatus("sending");
    const form = e.currentTarget;
    const data = new FormData(form);

    const name = ((data.get("name") as string) || "").trim();
    const company = ((data.get("company") as string) || "").trim();
    const budget = ((data.get("budget") as string) || "").trim();
    const timeline = ((data.get("timeline") as string) || "").trim();
    const message = ((data.get("message") as string) || "").trim();

    if (!name || !message) {
      setStatus("error");
      setErrorMessage("Please fill in both your name and project brief.");
      return;
    }

    const web3formsKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

    if (web3formsKey) {
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: web3formsKey,
            subject: `New Portfolio Brief from ${name}`,
            from_name: name,
            name,
            company,
            kind,
            budget,
            timeline,
            message,
          }),
        });

        const result = await response.json();
        if (result.success) {
          setStatus("sent");
          form.reset();
          return;
        }
      } catch (err) {
        console.error("Web3Forms error, falling back to mailto", err);
      }
    }

    const params = new URLSearchParams();
    params.set("subject", `Project brief: ${kind}`);
    params.set(
      "body",
      `Name: ${name}\nCompany: ${company}\nKind: ${kind}\nBudget: ${budget}\nTimeline: ${timeline}\n\n${message}`
    );

    window.location.href = `mailto:work@saefulrohman.dev?${params.toString()}`;
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0A0D14] p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#93C5FD]/40 bg-[#93C5FD]/15 text-[#93C5FD]">
          <svg
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-6 font-serif text-3xl italic text-[#F5F7FA]">
          Transmission dispatched.
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#8F9BB0]">
          Your brief has been routed. Expect a clear reply within 48 hours.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="pressable mt-7 inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/[0.04] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-white/30"
        >
          Send another brief
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-white/10 bg-[#0A0D14] p-6 md:p-8"
      noValidate
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD]">
          Project Brief
        </span>
        <span className="font-mono text-xs text-[#8F9BB0]">
          {status === "idle" && "Ready"}
          {status === "sending" && "Sending..."}
          {status === "error" && "Check fields"}
        </span>
      </div>

      {status === "error" && errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 py-6 md:grid-cols-2">
        <Field label="Name" name="name" placeholder="Your full name" required />
        <Field label="Company or Team" name="company" placeholder="Optional" />
      </div>

      <fieldset>
        <legend className="font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]">
          Project Realm
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              type="button"
              key={o}
              onClick={() => setKind(o)}
              aria-pressed={kind === o}
              className={clsx(
                "pressable min-h-[40px] rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em]",
                kind === o
                  ? "border-[#93C5FD]/60 bg-[#93C5FD]/15 text-[#BFDBFE]"
                  : "border-white/15 bg-[#040507] text-[#C7D0DF] hover:border-white/30 hover:text-[#F5F7FA]"
              )}
            >
              {o}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field label="Budget Range" name="budget" placeholder="e.g. $5k - $15k" />
        <Field label="Target Timeline" name="timeline" placeholder="e.g. Q1 2027" />
      </div>

      <div className="mt-6">
        <label
          htmlFor="brief-message"
          className="block font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]"
        >
          Brief Details *
        </label>
        <textarea
          id="brief-message"
          name="message"
          rows={5}
          required
          placeholder="Describe what you are building, key goals, and any links."
          className="mt-2.5 block w-full resize-y rounded-xl border border-white/15 bg-[#040507] p-4 text-sm text-[#F5F7FA] placeholder:text-[#8F9BB0]/60 focus:border-[#93C5FD] focus:outline-none"
        />
      </div>

      <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
        <p className="max-w-xs text-xs leading-relaxed text-[#8F9BB0]">
          Submitting routes your brief or opens your email client prefilled.
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="pressable inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5F7FA] px-7 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507] hover:bg-[#93C5FD]"
        >
          {status === "sending" ? "Sending..." : "Send project brief"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]"
      >
        {label} {required ? "*" : ""}
      </label>
      <input
        id={name}
        name={name}
        type="text"
        placeholder={placeholder}
        required={required}
        className="mt-2.5 block min-h-[44px] w-full rounded-xl border border-white/15 bg-[#040507] px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#8F9BB0]/60 focus:border-[#93C5FD] focus:outline-none"
      />
    </div>
  );
}
