import { Link } from "@tanstack/react-router";

import florLogo from "@/assets/logo-flor.svg";
import { cn } from "@/lib/utils";

/** Flor de retazos de Remanente (símbolo de la marca). */
export function LogoMark({ className }: { className?: string | undefined }) {
  return (
    <img
      src={florLogo}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("h-9 w-9 shrink-0", className)}
    />
  );
}

export function Logo({ to = "/", tone = "default" }: { to?: "/" | "/panel"; tone?: "default" | "light" }) {
  return (
    <Link
      to={to}
      className="group inline-flex min-h-11 items-center gap-2.5 rounded-sm"
      aria-label="Remanente, inicio"
    >
      {tone === "light" ? (
        // Sobre fondos verdes oscuros, la flor va sobre un círculo marfil para que se vea completa.
        <span className="grid h-10 w-10 place-items-center rounded-full bg-ivory">
          <LogoMark className="h-8 w-8" />
        </span>
      ) : (
        <LogoMark className="h-10 w-10" />
      )}
      <span
        className={cn(
          "font-display text-[26px] leading-none font-medium tracking-[-0.02em]",
          tone === "light" ? "text-deep-foreground" : "text-primary-deep",
        )}
      >
        Remanente
      </span>
    </Link>
  );
}
