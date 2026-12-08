"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/content";
import { cn } from "@/lib/utils";

type CopyEmailProps = {
  className?: string;
  display?: "label" | "address";
  showStatus?: boolean;
};

// Resolves true only when the address really reached the clipboard. The asynchronous Clipboard API is tried
// first; if it is missing or refuses (permissions, insecure context), the legacy copy command is tried before
// giving up, and its result is checked instead of assumed.
async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to the legacy copy below.
    }
  }

  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

const SUCCESS_MS = 2400;
const FAILURE_MS = 7000;

export function CopyEmail({
  className,
  display = "label",
  showStatus = true,
}: CopyEmailProps) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const onCopy = async () => {
    const ok = await copyText(CONTACT_EMAIL);
    setCopied(ok);
    setFailed(!ok);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        setCopied(false);
        setFailed(false);
      },
      ok ? SUCCESS_MS : FAILURE_MS,
    );
  };

  return (
    <>
      <button
        className={cn("copy-email", className)}
        data-cursor="COPY"
        onClick={onCopy}
        type="button"
      >
        {copied ? (
          <Check aria-hidden="true" size={16} strokeWidth={2} />
        ) : (
          <Copy aria-hidden="true" size={16} strokeWidth={1.8} />
        )}
        {display === "address" ? CONTACT_EMAIL : "Copy email address"}
      </button>
      {showStatus || failed ? (
        <span
          aria-live="polite"
          className="copy-email-status"
          data-state={failed ? "error" : undefined}
          role="status"
        >
          {copied
            ? "Email address copied."
            : failed
              ? `Copy failed. Please copy it manually: ${CONTACT_EMAIL}`
              : ""}
        </span>
      ) : null}
    </>
  );
}
