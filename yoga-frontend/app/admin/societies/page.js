"use client";
import { useCallback, useEffect, useState } from "react";
import Protected from "@/components/Protected";
import Shell from "@/components/Shell";
import AdminNav from "@/components/AdminNav";
import { api } from "@/lib/api";

function Page() {
  const [name, setName] = useState("");
  const [ward, setWard] = useState("");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api("/societies").then((d) => setList(d.societies)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await api("/societies", { method: "POST", body: { name, ward: Number(ward) } });
      setName(""); load();
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete "${s.name}" from ward ${s.ward}?`)) return;
    setError("");
    try { await api(`/societies/${s._id}`, { method: "DELETE" }); load(); } catch (err) { setError(err.message); }
  };

  const byWard = (list || []).reduce((acc, s) => ((acc[s.ward] ||= []).push(s), acc), {});

  return (
    <Shell sidebar={<AdminNav />}>
      <h1 className="mb-4 font-display text-2xl">Societies</h1>
      <form onSubmit={add} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4">
        <div className="min-w-[10rem] flex-1"><label className="label" htmlFor="n">Society name</label><input id="n" required className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="w-28"><label className="label" htmlFor="w">Ward</label><input id="w" type="number" min="1" required className="input" value={ward} onChange={(e) => setWard(e.target.value)} /></div>
        <button className="btn-primary" disabled={busy}>Add society</button>
      </form>
      {error && <p className="error mb-4">{error}</p>}
      {!list && !error && <p className="text-ink/60">Loading…</p>}
      {list && !list.length && <p className="text-ink/70">No societies yet. Add one so members can pick it at signup.</p>}
      {Object.keys(byWard).map((w) => (
        <section key={w} className="mb-5">
          <h2 className="mb-1 font-medium">Ward {w}</h2>
          <ul className="divide-y divide-ink/10 rounded-lg bg-white">
            {byWard[w].map((s) => (
              <li key={s._id} className="flex items-center justify-between p-3">
                <span>{s.name}</span>
                <button onClick={() => remove(s)} className="btn-danger">Delete</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Shell>
  );
}

export default function AdminSocieties() {
  return <Protected admin><Page /></Protected>;
}
