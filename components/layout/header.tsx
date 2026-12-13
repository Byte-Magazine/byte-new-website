"use client";

import {
  useState,
  type ComponentType,
  type CSSProperties,
  type SVGProps,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, Menu } from "lucide-react";

import { CodeNightMark } from "@/components/code-night/mark";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { accentVars } from "@/lib/brand-color";
import { SECTION_ACCENTS } from "@/lib/section-accents";
import {
  ALL_NAV_ITEMS,
  NAV_ITEMS,
  SECONDARY_NAV_ITEMS,
  SITE,
} from "@/lib/site";
import { cn } from "@/lib/utils";

import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";

type NavIcon = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

/** Icons are per-route, not a side effect of `featured`. */
const NAV_ICONS: Partial<Record<string, NavIcon>> = {
  "/bytecast": Headphones,
  "/code-night": CodeNightMark,
};

/**
 * Sections with an identity of their own wear their accent in the header on
 * every page, instead of the newest issue's colour.
 */
const NAV_STYLES: Partial<Record<string, CSSProperties>> = Object.fromEntries(
  Object.entries(SECTION_ACCENTS).map(([href, accent]) => [
    href,
    accentVars(accent) as CSSProperties,
  ]),
);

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
  style,
  featured = false,
  icon: Icon,
}: {
  href: string;
  label: string;
  pathname: string;
  onNavigate?: () => void;
  className?: string;
  style?: CSSProperties;
  featured?: boolean;
  icon?: NavIcon;
}) {
  const active = isActive(pathname, href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      style={style}
      className={cn(
        "relative rounded-md px-2.5 py-1.5 text-sm transition-colors",
        featured
          ? cn(
              "inline-flex items-center gap-1.5 font-semibold",
              active
                ? // On the accent fill, multi-colour icons draw their accent
                  // parts in the text colour so they stay visible.
                  "bg-accent text-accent-foreground [--mark-moon:currentColor]"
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
              style={NAV_STYLES[item.href]}
              className={isFeatured(item) ? "mx-1.5" : undefined}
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
                    style={NAV_STYLES[item.href]}
                    className={cn(
                      "py-2.5 text-base",
                      isFeatured(item) && "justify-start",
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
