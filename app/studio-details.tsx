"use client";

import { useEffect, useRef, useState } from "react";
import { Globe } from "./ink";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function JaipurClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="clock">
      <Globe />
      Jaipur, IN <time>{time || "IST"}</time>
    </span>
  );
}

export function Sound() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  function note(frequency: number) {
    const context = audio.current;
    if (!context || context.state !== "running") return;
    const voice = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    voice.frequency.setValueAtTime(frequency, now);
    voice.frequency.exponentialRampToValueAtTime(frequency * 1.45, now + 0.09);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    voice.connect(gain).connect(context.destination);
    voice.start(now);
    voice.stop(now + 0.18);
  }

  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!enabled) return;
    function sound(event: MouseEvent) {
      const control = (event.target as Element).closest("button,a");
      if (control && !control.matches(".sound")) note(control.matches("a") ? 330 : 495);
    }
    document.addEventListener("click", sound);
    return () => document.removeEventListener("click", sound);
  }, [enabled]);

  async function toggle() {
    if (enabled) {
      setEnabled(false);
      return;
    }
    audio.current ??= new AudioContext();
    await audio.current.resume();
    setEnabled(true);
    note(392);
  }

  return (
    <button className="sound" aria-label={enabled ? "Sound on" : "Sound off"} aria-pressed={enabled} onClick={toggle}>
      <span className="waveform" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>Sound {enabled ? "on" : "off"}</span>
    </button>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("Copy email");
  useEffect(() => {
    if (message === "Copy email") return;
    const timer = setTimeout(() => setMessage("Copy email"), 2400);
    return () => clearTimeout(timer);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied!");
    } catch {
      const address = document.querySelector(".address");
      if (address) window.getSelection()?.selectAllChildren(address);
      setMessage("Select and copy");
    }
  }
  return (
    <button className="copy" data-copied={message === "Copied!"} onClick={copy} aria-live="polite">
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <rect x="6" y="6" width="11" height="12" rx="2" />
        <path d="M3 14H2V2h11v1" />
      </svg>
      {message}
    </button>
  );
}
