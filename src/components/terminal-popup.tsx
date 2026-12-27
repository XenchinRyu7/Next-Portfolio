"use client";

import { useEffect, useRef, useState } from "react";
import { FiX, FiTerminal } from "react-icons/fi";
import type { Dictionary } from "@/i18n";

type LogLine = {
  text: string;
  type: "input" | "output" | "system";
};

export default function TerminalPopup({
  messages,
}: {
  messages: Dictionary["terminal"];
}) {
  const [open, setOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [logs, setLogs] = useState<LogLine[]>([
    { text: messages.initialLine1, type: "system" },
    {
      text: messages.initialLine2,
      type: "system",
    },
  ]);
  const logEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("open-terminal", handleOpen);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("open-terminal", handleOpen);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (!open) return null;

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    const newLogs = [
      ...logs,
      { text: `saeful@multiverse:~$ ${cmd}`, type: "input" as const },
    ];

    if (trimmed === "") {
      setLogs(newLogs);
      return;
    }

    let output = "";
    switch (trimmed) {
      case "help":
        output = messages.help;
        break;
      case "about":
        output = messages.about;
        break;
      case "chapters":
        output = messages.chapters;
        break;
      case "stats":
        output = messages.stats;
        break;
      case "projects":
        output = messages.projects;
        break;
      case "clear":
        setLogs([]);
        return;
      case "exit":
        setOpen(false);
        return;
      default:
        output = messages.notFound.replace("{cmd}", trimmed);
    }

    setLogs([...newLogs, { text: output, type: "output" }]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={messages.dialogAria}
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-enter flex h-[420px] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#080B12] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0E131F] px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#93C5FD]"
              aria-hidden="true"
            />
            <span className="ml-1 flex items-center gap-2 font-mono text-xs text-[#C7D0DF]">
              <FiTerminal
                className="h-3.5 w-3.5 text-[#93C5FD]"
                aria-hidden="true"
              />
              saeful@multiverse
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={messages.closeAria}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8F9BB0] transition-colors hover:bg-white/10 hover:text-[#F5F7FA]"
          >
            <FiX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          onClick={() => inputRef.current?.focus()}
          className="flex-1 cursor-text space-y-2 overflow-y-auto bg-[#040507] p-4 font-mono text-xs leading-relaxed"
        >
          {logs.map((log, i) => (
            <div key={i} className="whitespace-pre-wrap">
              {log.type === "system" && (
                <span className="text-[#8F9BB0]">{log.text}</span>
              )}
              {log.type === "input" && (
                <span className="text-[#F5F7FA]">{log.text}</span>
              )}
              {log.type === "output" && (
                <span className="text-[#93C5FD]">{log.text}</span>
              )}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>

        <div className="flex items-center gap-2 border-t border-white/10 bg-[#0A0D14] px-4 py-3">
          <label
            htmlFor="terminal-command-input"
            className="font-mono text-xs text-[#93C5FD]"
          >
            $
          </label>
          <input
            id="terminal-command-input"
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCommand(inputVal);
                setInputVal("");
              }
            }}
            placeholder={messages.placeholder}
            className="flex-1 bg-transparent font-mono text-xs text-[#F5F7FA] placeholder:text-[#8F9BB0]/60 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
