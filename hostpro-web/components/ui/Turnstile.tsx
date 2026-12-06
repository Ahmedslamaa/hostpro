"use client";
import { useEffect, useRef, useCallback } from "react";

/**
 * Widget Cloudflare Turnstile (CAPTCHA sans friction).
 *
 * Ne s'affiche QUE si NEXT_PUBLIC_TURNSTILE_SITE_KEY est défini. Sinon le
 * composant ne rend rien et appelle onVerify("") pour signaler « pas de captcha
 * requis » — le serveur est fail-open dans ce cas (voir lib/captcha.ts).
 *
 * Le script est chargé depuis challenges.cloudflare.com (autorisé dans la CSP).
 */

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();
    if (window.turnstile) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject());
      return;
    }
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject();
    document.head.appendChild(s);
  });
}

interface TurnstileProps {
  onVerify: (token: string) => void;
  /** Thème du widget. */
  theme?: "light" | "dark" | "auto";
}

export function Turnstile({ onVerify, theme = "light" }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onVerifyRef = useRef(onVerify);
  onVerifyRef.current = onVerify;

  const render = useCallback(() => {
    if (!SITE_KEY || !containerRef.current || !window.turnstile) return;
    if (widgetId.current) return; // déjà rendu
    widgetId.current = window.turnstile.render(containerRef.current, {
      sitekey: SITE_KEY,
      theme,
      callback: (token: string) => onVerifyRef.current(token),
      "expired-callback": () => onVerifyRef.current(""),
      "error-callback": () => onVerifyRef.current(""),
    });
  }, [theme]);

  useEffect(() => {
    // CAPTCHA non configuré : on considère la validation « neutre ».
    if (!SITE_KEY) {
      onVerifyRef.current("");
      return;
    }
    let mounted = true;
    loadScript()
      .then(() => { if (mounted) render(); })
      .catch(() => { /* script bloqué/indispo : le serveur reste maître de la décision */ });

    return () => {
      mounted = false;
      if (widgetId.current && window.turnstile) {
        try { window.turnstile.remove(widgetId.current); } catch { /* noop */ }
        widgetId.current = null;
      }
    };
  }, [render]);

  if (!SITE_KEY) return null;

  return <div ref={containerRef} style={{ minHeight: 65 }} />;
}
