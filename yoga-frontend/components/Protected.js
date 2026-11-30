"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

// Wraps a page: sends logged-out users to /login, and non-admins away from admin pages
export default function Protected({ admin = false, children }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/login");
    else if (user && admin && user.role !== "admin") router.replace("/dashboard");
  }, [user, admin, router]);

  if (!user || (admin && user.role !== "admin"))
    return <p className="p-10 text-center text-ink/60">Loading…</p>;
  return children;
}
