"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/admin", "Members"], ["/admin/events", "Events"], ["/admin/societies", "Societies"], ["/messages", "Chat"], ["/music", "Music"]];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 md:flex-col">
      {links.map(([href, text]) => (
        <Link key={href} href={href}
          className={`block rounded-md px-3 py-2 text-sm ${path === href ? "bg-pine-soft font-medium text-pine" : "text-ink hover:bg-pine-soft"}`}>
          {text}
        </Link>
      ))}
    </nav>
  );
}
