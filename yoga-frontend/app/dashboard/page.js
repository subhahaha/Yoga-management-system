"use client";
import { useEffect, useState } from "react";
import Protected from "@/components/Protected";
import Shell from "@/components/Shell";
import { useAuth } from "@/components/AuthProvider";
import MemberNav from "@/components/MemberNav";
import { api } from "@/lib/api";

const tips = [
  ["Start before sunrise", "Early practice is quieter. Keep your mat ready the night before."],
  ["Begin with breath", "Two minutes of slow breathing settles the body before any posture."],
  ["Go slowly", "Hold each posture only as long as you can breathe evenly."],
];

function audienceLabel(e) {
  if (e.audience === "all") return "All members";
  if (e.audience === "ward") return `Ward ${e.ward}`;
  return `${e.society?.name || "Society"}, ward ${e.ward}`;
}

function Events() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/events").then((d) => setEvents(d.events)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!events) return <p className="text-ink/60">Loading events…</p>;
  if (!events.length) return <p className="text-ink/70">No upcoming events for your ward yet. New ones from the admin will show up here.</p>;

  return (
    <ul className="divide-y divide-ink/10 rounded-lg bg-white">
      {events.map((e) => {
        const d = new Date(e.startsAt);
        return (
          <li key={e._id} className="flex gap-4 p-4">
            <div className="w-14 shrink-0 text-center">
              <div className="font-display text-3xl leading-none text-pine">{d.getDate()}</div>
              <div className="text-sm text-ink/60">{d.toLocaleString("en-GB", { month: "short" })}</div>
            </div>
            <div className="min-w-0">
              <h3 className="font-medium">{e.title}</h3>
              <p className="text-sm text-ink/60">
                {d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}
                {e.location ? `, ${e.location}` : ""}
              </p>
              <p className="mt-2 whitespace-pre-line text-ink/80">{e.description}</p>
              <span className="mt-2 inline-block rounded bg-pine-soft px-2 py-0.5 text-xs text-pine">{audienceLabel(e)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Home() {
  const { user } = useAuth();
  const approved = user.status === "approved" || user.role === "admin";
  return (
    <Shell sidebar={<MemberNav approved={approved} />}>
      <h1 className="mb-4 font-display text-2xl">Good morning, {user.firstName}</h1>
      {approved ? (
        <Events />
      ) : (
        <>
          <div className="mb-6 rounded-lg border-l-4 border-marigold bg-white p-4">
            <p className="font-medium">Your account is waiting for approval</p>
            <p className="text-sm text-ink/70">An admin is checking your details. Events, messages and music unlock once you are approved.</p>
          </div>
          <h2 className="mb-2 font-medium">While you wait</h2>
          <ul className="space-y-3">
            {tips.map(([t, d]) => (
              <li key={t} className="rounded-lg bg-white p-4"><p className="font-medium">{t}</p><p className="text-sm text-ink/70">{d}</p></li>
            ))}
          </ul>
        </>
      )}
    </Shell>
  );
}

export default function Dashboard() {
  return <Protected><Home /></Protected>;
}
