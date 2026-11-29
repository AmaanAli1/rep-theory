"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ContactForm, { type ContactResult } from "@/components/ContactForm";
import { ANSWERS, greetingFor, matchAnswer, type Answer } from "@/lib/chat";
import { useConsent } from "@/lib/consent";
import { track } from "@/lib/track";

type Msg =
  | { from: "bot"; text: string; link?: { href: string; label: string } }
  | { from: "me"; text: string }
  | { from: "form"; prefill: string }
  | { from: "sent"; result: ContactResult };

const KEY_PAGES = /^\/($|equipment|programs|cart|blog\/)/;
const SEEN_KEY = "rt-chat-greeted";


export default function ChatWidget() {
  const pathname = usePathname();
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const lastQuestion = useRef("");

  // Proactive greeting on key pages: once per session, after 8 seconds
  useEffect(() => {
    if (open || !KEY_PAGES.test(pathname)) return;
    let greeted = false;
    try {
      greeted = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (greeted) return;
    const t = window.setTimeout(() => setTeaser(true), 8000);
    return () => window.clearTimeout(t);
  }, [pathname, open]);

  const markGreeted = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  const botSay = (answer: Answer | string, delay = 650) => {
    const a: Answer = typeof answer === "string" ? { text: answer } : answer;
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: "bot", text: a.text, link: a.link }]);
      if (a.handoff) setMsgs((m) => [...m, { from: "form", prefill: lastQuestion.current }]);
    }, delay);
  };

  const openChat = () => {
    setOpen(true);
    markGreeted();
    track("chat_opened", { page: pathname });
    if (msgs.length === 0) botSay(greetingFor(pathname), 500);
  };

  // Esc closes; focus the input when opening
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const ask = (q: string, chipId?: string) => {
    const question = q.trim();
    if (!question) return;
    lastQuestion.current = question;
    setMsgs((m) => [...m, { from: "me", text: question }]);
    const hit = matchAnswer(question, chipId);
    track("chat_question", { topic: hit.id });
    botSay(hit.answer);
  };

  const onSent = (result: ContactResult) => {
    setMsgs((m) => [...m.filter((x) => x.from !== "form"), { from: "sent", result }]);
  };

  // Keep the launcher clear of the cookie banner on phones until a choice is made
  const hideOnPhone = consent === null && !open;

  return (
    <>
      {teaser && !open && (
        <div role="status" className="toast-in fixed bottom-[5.25rem] right-6 z-[41] flex max-w-[17rem] items-start gap-2 border-2 border-ink bg-paper p-3.5 text-sm shadow-[5px_5px_0_var(--color-accent)] max-sm:hidden">
          <button type="button" onClick={openChat} className="text-left leading-snug">
            {greetingFor(pathname)}
          </button>
          <button type="button" onClick={markGreeted} aria-label="Dismiss" className="-mr-1 -mt-1 px-1 font-mono text-stone hover:text-ink">
            ✕
          </button>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-expanded={open}
        aria-controls="rt-chat"
        aria-label={open ? "Close chat" : "Chat with Rep Theory"}
        className={`fixed bottom-6 right-6 z-[41] flex h-13 items-center gap-2.5 border-2 border-ink bg-accent px-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-ink)] ${hideOnPhone ? "max-sm:hidden" : ""}`}
      >
        {open ? (
          <span aria-hidden="true" className="text-base">✕</span>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
            <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 9.5h8M8 12.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
        <span className="max-sm:hidden">{open ? "Close" : "Ask us"}</span>
        {teaser && !open && <span aria-hidden="true" className="live-dot size-2 rounded-full bg-ink" />}
      </button>

      {open && (
        <div
          id="rt-chat"
          role="dialog"
          aria-label="Chat with Rep Theory"
          className="drop-in fixed bottom-[5.25rem] right-3 z-[41] flex h-[min(34rem,calc(100dvh-7rem))] w-[min(23.5rem,calc(100vw-1.5rem))] flex-col border-2 border-ink bg-chalk shadow-[8px_8px_0_var(--color-ink)] sm:right-14"
        >
          <div className="flex items-center gap-3 bg-ink px-4 py-3 text-chalk">
            <span aria-hidden="true" className="flex size-9 items-center justify-center bg-accent font-display text-lg font-black text-ink">RT</span>
            <div className="flex flex-col">
              <span className="font-display text-xl font-black uppercase leading-none">Ask Rep Theory</span>
              <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ash">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#5fd08a]" /> Instant answers · humans in 1 day
              </span>
            </div>
          </div>

          <div ref={listRef} className="flex flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain p-3.5" aria-live="polite">
            {msgs.map((m, i) => {
              if (m.from === "me")
                return (
                  <p key={i} className="ml-auto max-w-[85%] bg-ink px-3 py-2 text-sm text-chalk">
                    {m.text}
                  </p>
                );
              if (m.from === "bot")
                return (
                  <div key={i} className="max-w-[88%] border-2 border-ink bg-paper px-3 py-2 text-sm leading-relaxed">
                    {m.text}
                    {m.link && (
                      <Link href={m.link.href} onClick={() => setOpen(false)} className="mt-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ember underline underline-offset-[3px]">
                        {m.link.label} →
                      </Link>
                    )}
                  </div>
                );
              if (m.from === "form")
                return (
                  <div key={i} className="border-2 border-ink bg-paper p-3">
                    <ContactForm compact source={`chat:${pathname}`} initialMessage={m.prefill} onSent={onSent} />
                  </div>
                );
              return (
                <div key={i} role="status" className="max-w-[92%] border-2 border-ink bg-ink px-3 py-2.5 text-sm leading-relaxed text-chalk shadow-[4px_4px_0_var(--color-accent)]">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-accent">✓ Sent · {m.result.ticket}</span>
                  {m.result.reply}
                </div>
              );
            })}
            {typing && (
              <span className="inline-flex w-fit gap-1 border-2 border-ink bg-paper px-3 py-2.5" aria-label="Typing">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="typing-dot size-1.5 rounded-full bg-ink" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t-2 border-ink px-3 pt-2.5">
            {ANSWERS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => ask(a.chip, a.id)}
                className="border border-ink bg-paper px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors hover:bg-ink hover:text-chalk"
              >
                {a.chip}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
              setText("");
            }}
            className="flex gap-2 p-3"
          >
            <label htmlFor="rt-chat-input" className="sr-only">Type a question</label>
            <input
              id="rt-chat-input"
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={300}
              placeholder="Type a question…"
              className="min-w-0 flex-1 border-2 border-ink bg-paper px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_var(--color-accent)]"
            />
            <button type="submit" aria-label="Send" className="border-2 border-ink bg-ink px-3.5 font-mono text-chalk transition-colors hover:bg-ember">
              →
            </button>
          </form>
        </div>
      )}
    </>
  );
}
