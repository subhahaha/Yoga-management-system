"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export function fullName(u) {
  return [u.firstName, u.middleName, u.lastName].filter(Boolean).join(" ");
}

export default function Shell({ sidebar, children }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const out = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between bg-pine px-5 py-3 text-white">
        <span className="font-display text-xl">Morning Yoga</span>
        <div className="flex items-center gap-3">
          <img src={user.photoUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
          <span className="hidden text-sm sm:block">{user.firstName}</span>
          <button onClick={out} className="rounded-md border border-white/40 px-3 py-1 text-sm hover:bg-white/10">
            Log out
          </button>
        </div>
      </header>
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 md:flex-row">
        {sidebar && <aside className="md:w-48 md:shrink-0">{sidebar}</aside>}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
