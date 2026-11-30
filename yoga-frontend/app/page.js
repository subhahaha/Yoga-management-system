"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user === undefined) return;
    router.replace(!user ? "/login" : user.role === "admin" ? "/admin" : "/dashboard");
  }, [user, router]);
  return <p className="p-10 text-center text-ink/60">Loading…</p>;
}
