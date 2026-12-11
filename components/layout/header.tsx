"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ALL_NAV_ITEMS,
  NAV_ITEMS,
  SECONDARY_NAV_ITEMS,
  SITE,
} from "@/lib/site";
import { cn } from "@/lib/utils";

import { CodeNightMark } from "@/components/code-night/blocks";

import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";

type NavIcon = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

/** Icons are per-route, not a side effect of `featured`. */
const NAV_ICONS: Partial<Record<string, NavIcon>> = {
  "/bytecast": Headphones,
  "/code-night": CodeNightMark,
};

/** Per-route classes: the Code Night pill wears its own palette. */
const NAV_CLASSES: Partial<Record<string, string>> = {
  "/code-night": "cn-accent",
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isFeatured(item: object): boolean {
  return "featured" in item && item.featured === true;
}

function NavLink({
  href,
  label,
  pathname,
  onNavigate,
  className,
  featured = false,
  icon: Icon,
}: {
  href: string;
  label: string;
  pathname: string;
  onNavigate?: () => void;
  className?: string;
  featured?: boolean;
  icon?: NavIcon;
}) {
  const active = isActive(pathname, href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-md px-2.5 py-1.5 text-sm transition-colors",
        featured
          ? cn(
              "inline-flex items-center gap-1.5 font-semibold",
              active
                ? "bg-accent text-accent-foreground"
                : "bg-accent/15 text-accent hover:bg-accent/25",
            )
          : active
            ? "font-semibold text-foreground"
            : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden /> : null}
      {label}
      {!featured && active ? (
        <span className="absolute inset-x-2.5 -bottom-0.5 hidden h-px bg-accent lg:block" />
      ) : null}
    </Link>
  );
}

export function Header({ binary }: { binary?: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Logo binary={binary} />

        <nav
          className="hidden items-center gap-0.5 lg:flex"
          aria-label="ناوبری اصلی"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              featured={isFeatured(item)}
              icon={NAV_ICONS[item.href]}
              pathname={pathname}
              className={NAV_CLASSES[item.href]}
            />
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1">
          <nav
            className="hidden items-center gap-0.5 lg:flex"
            aria-label="ناوبری فرعی"
          >
            {SECONDARY_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                pathname={pathname}
              />
            ))}
          </nav>

          <SearchDialog />
          <ThemeToggle />

          {/* Keyed on the path so any navigation remounts it closed, not just
              taps on its own links. */}
          <Sheet key={pathname} open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="منو"
                >
                  <Menu className="size-[1.15rem]" />
                </Button>
              }
            />
            {/* The trigger sits at the left end of the RTL header, so the
                panel slides in from the left to match it. */}
            <SheetContent side="left" className="w-72">
              <SheetTitle className="sr-only">{SITE.name}</SheetTitle>
              <nav className="flex flex-col gap-1 p-4 pt-12" aria-label="منو">
                {ALL_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    featured={isFeatured(item)}
                    icon={NAV_ICONS[item.href]}
                    pathname={pathname}
                    onNavigate={() => setMenuOpen(false)}
                    className={cn(
                      "py-2.5 text-base",
                      isFeatured(item) && "justify-start",
                      NAV_CLASSES[item.href],
                    )}
                  />
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
