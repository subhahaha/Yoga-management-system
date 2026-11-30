"use client";
import { useCallback, useEffect, useState } from "react";
import Protected from "@/components/Protected";
import Shell from "@/components/Shell";
import AdminNav from "@/components/AdminNav";
import { api } from "@/lib/api";

const blank = { title: "", description: "", startsAt: "", location: "", audience: "all", ward: "", society: "" };

function audienceLabel(e) {
  if (e.audience === "all") return "All members";
  if (e.audience === "ward") return `Ward ${e.ward}`;
  return `${e.society?.name || "Society"}, ward ${e.ward}`;
}

function Page() {
  const [f, setF] = useState(blank);
  const [societies, setSocieties] = useState([]);
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const load = useCallback(() => {
    api("/events?limit=50").then((d) => setEvents(d.events)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  // Society events: pick the ward first, then one of its societies
  useEffect(() => {
    setF((p) => ({ ...p, society: "" }));
    const w = Number(f.ward);
    if (f.audience !== "society" || !Number.isInteger(w) || w < 1) return setSocieties([]);
    api(`/societies?ward=${w}`).then((d) => setSocieties(d.societies)).catch(() => setSocieties([]));
  }, [f.ward, f.audience]);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setOk(""); setBusy(true);
    const body = {
      title: f.title, description: f.description, location: f.location,
      startsAt: new Date(f.startsAt).toISOString(), // keeps the admin's local time zone
      audience: f.audience,
    };
    if (f.audience === "ward") body.ward = Number(f.ward);
    if (f.audience === "society") body.society = f.society;
    try {
      await api("/events", { method: "POST", body });
      setF(blank); setOk("Event posted"); load();
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const remove = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    try { await api(`/events/${ev._id}`, { method: "DELETE" }); load(); } catch (err) { setError(err.message); }
  };

  return (
    <Shell sidebar={<AdminNav />}>
      <h1 className="mb-4 font-display text-2xl">Post an event</h1>
      <form onSubmit={submit} className="mb-8 space-y-4 rounded-lg bg-white p-4">
        {error && <p className="error">{error}</p>}
        {ok && <p className="rounded-md bg-pine-soft px-3 py-2 text-sm text-pine">{ok}</p>}
        <div><label className="label" htmlFor="t">Title</label><input id="t" required className="input" value={f.title} onChange={set("title")} /></div>
        <div><label className="label" htmlFor="d">Description</label><textarea id="d" required rows={3} className="input" value={f.description} onChange={set("description")} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="s">Date and time</label><input id="s" type="datetime-local" required className="input" value={f.startsAt} onChange={set("startsAt")} /></div>
          <div><label className="label" htmlFor="l">Location (optional)</label><input id="l" className="input" value={f.location} onChange={set("location")} /></div>
        </div>
        <div className="grid items-end gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="a">Who can see it</label>
            <select id="a" className="input" value={f.audience} onChange={set("audience")}>
              <option value="all">All members</option>
              <option value="ward">One ward</option>
              <option value="society">One society</option>
            </select>
          </div>
          {f.audience !== "all" && (
            <div><label className="label" htmlFor="w">Ward number</label><input id="w" type="number" min="1" required className="input" value={f.ward} onChange={set("ward")} /></div>
          )}
          {f.audience === "society" && (
            <div>
              <label className="label" htmlFor="so">Society</label>
              <select id="so" required className="input" value={f.society} onChange={set("society")} disabled={!societies.length}>
                <option value="">{societies.length ? "Choose a society" : "Enter a ward with societies"}</option>
                {societies.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <button className="btn-primary" disabled={busy}>{busy ? "Posting…" : "Post event"}</button>
      </form>

      <h2 className="mb-2 font-display text-xl">Upcoming events</h2>
      {!events && <p className="text-ink/60">Loading…</p>}
      {events && !events.length && <p className="text-ink/70">No upcoming events.</p>}
      {events?.length > 0 && (
        <ul className="divide-y divide-ink/10 rounded-lg bg-white">
          {events.map((ev) => (
            <li key={ev._id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{ev.title}</p>
                <p className="text-sm text-ink/60">{new Date(ev.startsAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
                <span className="mt-1 inline-block rounded bg-pine-soft px-2 py-0.5 text-xs text-pine">{audienceLabel(ev)}</span>
              </div>
              <button onClick={() => remove(ev)} className="btn-danger">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

export default function AdminEvents() {
  return <Protected admin><Page /></Protected>;
}
