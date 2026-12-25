"use client";

import type { CSSProperties } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useThemeStore } from "@/lib/stores/theme";

/**
 * The site's toaster, mounted once in app/layout.tsx; call `toast()` from
 * "sonner" anywhere to show one. It follows the site's own theme store (not
 * next-themes, which this site doesn't use), reads right to left, and takes
 * its colours, font and radius from the design tokens, so it matches the
 * page it sits on, Code Night's palette included.
 *
 * Sonner injects its CSS outside Tailwind's layers, where it beats utility
 * classes, so the look is set through its CSS variables and inline style.
 */
function Toaster({ ...props }: ToasterProps) {
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);

  return (
    <Sonner
      theme={resolvedTheme}
      dir="rtl"
      position="bottom-center"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          fontFamily: "var(--font-sans)",
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "1rem",
        } as CSSProperties
      }
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
          fontSize: "0.9rem",
          lineHeight: "1.75",
          boxShadow: "0 16px 40px -18px rgb(0 0 0 / 0.5)",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
