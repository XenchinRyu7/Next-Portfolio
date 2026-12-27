"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiCheck, FiCopy, FiExternalLink, FiMail } from "react-icons/fi";
import type { Dictionary } from "@/i18n";

type Status = "idle" | "sending" | "sent-api" | "sent-mailto" | "error";

type PreparedBrief = {
  subject: string;
  body: string;
  mailtoHref: string;
  gmailHref: string;
};

const TARGET_EMAIL = "work@saefulrohman.dev";

export default function ContactForm({
  messages,
}: {
  messages: Dictionary["contactForm"];
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [kind, setKind] = useState<string>("Fullstack");
  const [prepared, setPrepared] = useState<PreparedBrief | null>(null);
  const [copied, setCopied] = useState(false);

  const options = messages.options;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setCopied(false);
    setStatus("sending");

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = ((data.get("name") as string) || "").trim();
    const email = ((data.get("email") as string) || "").trim();
    const company = ((data.get("company") as string) || "").trim();
    const budget = ((data.get("budget") as string) || "").trim();
    const timeline = ((data.get("timeline") as string) || "").trim();
    const message = ((data.get("message") as string) || "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setErrorMessage(messages.errorRequired);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setErrorMessage(messages.errorInvalidEmail);
      return;
    }

    const subject = `${messages.subjectPrefix} [${kind}] ${messages.subjectFrom} ${name}`;
    const bodyLines = [
      `${messages.bodyLabels.name}: ${name}`,
      `${messages.bodyLabels.email}: ${email}`,
      company ? `${messages.bodyLabels.company}: ${company}` : null,
      `${messages.bodyLabels.realm}: ${kind}`,
      budget ? `${messages.bodyLabels.budget}: ${budget}` : null,
      timeline ? `${messages.bodyLabels.timeline}: ${timeline}` : null,
      "",
      messages.bodyLabels.brief,
      message,
    ].filter((line): line is string => line !== null);
    const body = bodyLines.join("\n");

    const encSubject = encodeURIComponent(subject);
    const encBody = encodeURIComponent(body);
    const mailtoHref = `mailto:${TARGET_EMAIL}?subject=${encSubject}&body=${encBody}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      TARGET_EMAIL
    )}&su=${encSubject}&body=${encBody}`;

    const rawKey = (
      import.meta.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
      import.meta.env.PUBLIC_WEB3FORMS_KEY ||
      ""
    ).trim();
    const web3formsKey =
      rawKey && rawKey !== "[SENSITIVE]" ? rawKey : undefined;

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
            subject,
            from_name: name,
            email,
            replyto: email,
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
          setPrepared({ subject, body, mailtoHref, gmailHref });
          setStatus("sent-api");
          form.reset();
          return;
        }
      } catch (err) {
        console.warn("Web3Forms unavailable, routing directly via email:", err);
      }
    }

    // Direct email dispatch to work@saefulrohman.dev
    setPrepared({ subject, body, mailtoHref, gmailHref });
    setStatus("sent-mailto");
    window.location.href = mailtoHref;
  };

  const handleCopy = async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${TARGET_EMAIL}\nSubject: ${prepared.subject}\n\n${prepared.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (status === "sent-api" || status === "sent-mailto") {
    return (
      <div className="cosmic-panel flex min-h-[420px] flex-col items-center justify-center rounded-2xl p-8 text-center md:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#93C5FD]/40 bg-[#93C5FD]/15 text-[#93C5FD]">
          <FiCheck className="h-7 w-7" aria-hidden="true" />
        </div>

        <h3 className="mt-6 font-serif text-3xl italic text-[#F5F7FA] md:text-4xl">
          {status === "sent-api"
            ? messages.sentApiTitle
            : messages.sentMailtoTitle}
        </h3>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#C7D0DF]">
          {status === "sent-api" ? (
            <>
              {messages.sentApiBodyBefore}{" "}
              <span className="font-mono text-[#93C5FD]">{TARGET_EMAIL}</span>
              {messages.sentApiBodyAfter}
            </>
          ) : (
            <>
              {messages.sentMailtoBodyBefore}{" "}
              <span className="font-mono text-[#93C5FD]">{TARGET_EMAIL}</span>
              {messages.sentMailtoBodyAfter}
            </>
          )}
        </p>

        {prepared && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={prepared.gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F5F7FA] px-6 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507] hover:bg-[#93C5FD]"
            >
              <span>{messages.sendViaGmail}</span>
              <FiExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={prepared.mailtoHref}
              className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD]/60"
            >
              <FiMail className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>{messages.openMailApp}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 font-mono text-xs uppercase tracking-[0.14em] text-[#C7D0DF] hover:border-white/30 hover:text-[#F5F7FA]"
            >
              <FiCopy className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>{copied ? messages.copied : messages.copyBrief}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-7 font-mono text-xs uppercase tracking-[0.14em] text-[#8F9BB0] underline-offset-4 hover:text-[#F5F7FA] hover:underline"
        >
          {messages.writeAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="cosmic-panel rounded-2xl p-6 md:p-8"
      noValidate
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD]">
          {messages.headerLabel} &rarr; {TARGET_EMAIL}
        </span>
        <span className="font-mono text-xs text-[#8F9BB0]">
          {status === "idle" && messages.statusReady}
          {status === "sending" && messages.statusRouting}
          {status === "error" && messages.statusCheckFields}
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
        <Field
          label={messages.fields.name}
          name="name"
          placeholder={messages.fields.namePlaceholder}
          required
        />
        <Field
          label={messages.fields.email}
          name="email"
          type="email"
          placeholder={messages.fields.emailPlaceholder}
          required
        />
      </div>

      <div className="mb-6">
        <Field
          label={messages.fields.company}
          name="company"
          placeholder={messages.fields.companyPlaceholder}
        />
      </div>

      <fieldset>
        <legend className="font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]">
          {messages.projectRealm}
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
        <Field
          label={messages.fields.budget}
          name="budget"
          placeholder={messages.fields.budgetPlaceholder}
        />
        <Field
          label={messages.fields.timeline}
          name="timeline"
          placeholder={messages.fields.timelinePlaceholder}
        />
      </div>

      <div className="mt-6">
        <label
          htmlFor="brief-message"
          className="block font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]"
        >
          {messages.fields.brief} *
        </label>
        <textarea
          id="brief-message"
          name="message"
          rows={5}
          required
          placeholder={messages.fields.briefPlaceholder}
          className="mt-2.5 block w-full resize-y rounded-xl border border-white/15 bg-[#040507] p-4 text-sm text-[#F5F7FA] placeholder:text-[#8F9BB0]/60 focus:border-[#93C5FD] focus:outline-none"
        />
      </div>

      <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
        <p className="max-w-xs text-xs leading-relaxed text-[#8F9BB0]">
          {messages.routesDirectly}{" "}
          <span className="font-mono text-[#C7D0DF]">{TARGET_EMAIL}</span>.
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="pressable inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5F7FA] px-7 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507] hover:bg-[#93C5FD]"
        >
          {status === "sending" ? messages.routing : messages.submit}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  name: string;
  type?: "text" | "email";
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
        type={type}
        placeholder={placeholder}
        required={required}
        className="mt-2.5 block min-h-[44px] w-full rounded-xl border border-white/15 bg-[#040507] px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#8F9BB0]/60 focus:border-[#93C5FD] focus:outline-none"
      />
    </div>
  );
}
