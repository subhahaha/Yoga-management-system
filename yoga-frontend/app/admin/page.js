"use client";
import { useCallback, useEffect, useState } from "react";
import Protected from "@/components/Protected";
import Shell, { fullName } from "@/components/Shell";
import AdminNav from "@/components/AdminNav";
import { api } from "@/lib/api";

const tabs = ["pending", "approved", "rejected"];

function MemberRow({ m, onChange }) {
  const [busy, setBusy] = useState(false);
  const act = async (status) => {
    let reason = "";
    if (status === "rejected") {
      reason = window.prompt("Reason for rejecting (optional):") ?? null;
      if (reason === null) return;
    }
    setBusy(true);
    try {
      await api(`/admin/users/${m._id}/status`, { method: "PATCH", body: { status, reason } });
      onChange();
    } catch (e) {
      alert(e.message);
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-4 p-4">
      <a href={m.photoUrl} target="_blank" rel="noreferrer">
        <img src={m.photoUrl} alt={`Photo of ${fullName(m)}`} className="h-20 w-20 rounded-md object-cover" />
      </a>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{fullName(m)}</p>
        <p className="text-sm text-ink/70">{m.email}</p>
        <p className="text-sm">Ward {m.ward}, {m.society?.name}{m.tole ? `, ${m.tole}` : ""}</p>
        <p className="text-xs text-ink/50">Signed up {new Date(m.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>
        {m.status === "rejected" && m.rejectionReason && <p className="text-xs text-red-700">Reason: {m.rejectionReason}</p>}
      </div>
      <div className="flex gap-2">
        {m.status !== "approved" && <button disabled={busy} onClick={() => act("approved")} className="btn-primary">Approve</button>}
        {m.status !== "rejected" && <button disabled={busy} onClick={() => act("rejected")} className="btn-danger">Reject</button>}
      </div>
    </li>
  );
}

function Dashboard() {
  const [tab, setTab] = useState("pending");
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    Promise.all([api(`/admin/users?status=${tab}&limit=50`), api("/admin/stats")])
      .then(([u, s]) => { setData(u); setStats(s.counts); })
      .catch((e) => setError(e.message));
  }, [tab]);
  useEffect(() => { setData(null); load(); }, [load]);

  return (
    <Shell sidebar={<AdminNav />}>
      <h1 className="mb-4 font-display text-2xl">Members</h1>
      <div className="mb-4 flex gap-2" role="tablist">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-sm capitalize ${tab === t ? "bg-pine text-white" : "bg-white text-ink hover:bg-pine-soft"}`}>
            {t}{stats ? ` (${stats[t]})` : ""}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="text-ink/60">Loading…</p>}
      {data && !data.users.length && <p className="text-ink/70">No {tab} members.</p>}
      {data && data.users.length > 0 && (
        <ul className="divide-y divide-ink/10 rounded-lg bg-white">
          {data.users.map((m) => <MemberRow key={m._id} m={m} onChange={load} />)}
        </ul>
      )}
    </Shell>
  );
}

export default function Admin() {
  return <Protected admin><Dashboard /></Protected>;
}
