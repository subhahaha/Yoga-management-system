"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MemberNav({ approved }) {
  const path = usePathname();
  const base = "block rounded-md px-3 py-2 text-sm";
  const link = (href, text, enabled = true) =>
    enabled ? (
      <Link key={href} href={href} className={`${base} ${path === href ? "bg-pine-soft font-medium text-pine" : "text-ink hover:bg-pine-soft"}`}>{text}</Link>
    ) : (
      <span key={text} className={`${base} text-ink/40`} title={approved ? "Coming soon" : "Available after approval"}>{text}</span>
    );
  return (
    <nav className="flex gap-1 md:flex-col">
      {link("/dashboard", "Events")}
      {link("/messages", "Messages", approved)}
      {link("/music", "Music", approved)}
    </nav>
  );
}
