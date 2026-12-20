"use client";
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Host Pro — logo principal.
 * Rend l'icône officielle du kit logo (public/brand/hostpro-icon.svg), seule.
 * Pour le logotype complet « Host Pro », utiliser <BrandLogo />.
 */
interface LogoMarkProps {
  variant?: "color" | "mono-dark" | "mono-light" | "wordmark" | "light" | "dark";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  as?: "div" | "a" | "link";
  href?: string;
  onClick?: () => void;
}

const SIZES: Record<string, number> = { sm: 34, md: 46, lg: 60, xl: 76 };

export const LogoMark = React.forwardRef<
  HTMLDivElement | HTMLAnchorElement,
  LogoMarkProps
>(({ size = "md", className, as = "div", href = "/", onClick }, ref) => {
  const s = SIZES[size] ?? 46;

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/hostpro-icon.svg?v=6"
      alt="Host Pro"
      width={s}
      height={s}
      draggable={false}
      className={cn("select-none block", className)}
      style={{ width: s, height: s }}
    />
  );

  if (as === "link") {
    return (
      <Link
        href={href}
        className="inline-flex hover:opacity-80 transition-opacity duration-200"
        ref={ref as React.ForwardedRef<HTMLAnchorElement>}
      >
        {img}
      </Link>
    );
  }

  if (as === "a") {
    return (
      <a
        href={href}
        onClick={onClick}
        className="inline-flex cursor-pointer hover:opacity-80 transition-opacity duration-200"
        ref={ref as React.ForwardedRef<HTMLAnchorElement>}
      >
        {img}
      </a>
    );
  }

  return (
    <div
      ref={ref as React.ForwardedRef<HTMLDivElement>}
      onClick={onClick}
      className={cn(
        "inline-flex",
        onClick && "cursor-pointer hover:opacity-80 transition-opacity duration-200"
      )}
    >
      {img}
    </div>
  );
});

LogoMark.displayName = "LogoMark";
