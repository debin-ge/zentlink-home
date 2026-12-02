import type { ReactNode } from "react";
import { SmartLink } from "./link";
import { AppleIcon } from "./platform-icons";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="max-w-[26em]">
      <h2 className="h2 text-[28px] sm:text-[34px]">{title}</h2>
      {sub ? <p className="lede mt-4 text-[16.5px] leading-relaxed text-mute">{sub}</p> : null}
    </div>
  );
}

/**
 * The page's one layout: the heading keeps to the left column and stays in view,
 * the content runs down the right.
 */
export function Split({ head, children, sticky = true }: { head: ReactNode; children: ReactNode; sticky?: boolean }) {
  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className={sticky ? "lg:sticky lg:top-28" : ""}>{head}</div>
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </div>
  );
}

type ButtonProps = { href: string; children: ReactNode; variant?: "primary" | "ghost"; className?: string };

export function ButtonLink({ href, children, variant = "ghost", className = "" }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 h-10 text-[14px] font-medium transition-colors";
  const styles =
    variant === "primary"
      ? "bg-strong text-ground hover:bg-soft"
      : "border border-line-strong text-soft hover:border-strong hover:text-strong";
  return (
    <SmartLink href={href} className={`${base} ${styles} ${className}`}>
      {children}
    </SmartLink>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SmartLink
      href={href}
      className="inline-block text-[14.5px] text-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-strong hover:decoration-strong"
    >
      {children}
    </SmartLink>
  );
}

export function DownloadButton({ label, note, href }: { label: string; note: string; href: string }) {
  return (
    <SmartLink
      href={href}
      className="inline-flex h-[52px] items-center gap-3 rounded-full bg-strong pl-5 pr-6 text-ground transition-colors hover:bg-soft"
    >
      <AppleIcon className="size-5" />
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[15px] font-semibold">{label}</span>
        <span className="text-[11.5px] text-ground/65">{note}</span>
      </span>
    </SmartLink>
  );
}

export function StatusDot({ tone }: { tone: "mint" | "amber" | "rose" | "idle" }) {
  const color = {
    mint: "bg-mint",
    amber: "bg-amber dot-running",
    rose: "bg-rose",
    idle: "bg-faint",
  }[tone];
  return <span aria-hidden="true" className={`inline-block size-[7px] shrink-0 rounded-full ${color}`} />;
}
