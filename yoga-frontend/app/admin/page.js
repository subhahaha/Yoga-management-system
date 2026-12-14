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
  const [ward, setWard] = useState("");
  const [society, setSociety] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState(""); // search text after a short pause in typing
  const [societies, setSocieties] = useState([]);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api("/societies").then((d) => setSocieties(d.societies)).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const wards = [...new Set(societies.map((s) => s.ward))].sort((a, b) => a - b);
  const wardSocieties = societies.filter((s) => String(s.ward) === ward);

  const load = useCallback(() => {
    setError("");
    const scope = new URLSearchParams();
    if (ward) scope.set("ward", ward);
    if (society) scope.set("society", society);
    const list = new URLSearchParams(scope);
    list.set("status", tab);
    list.set("limit", "50");
    if (q) list.set("q", q);
    Promise.all([api(`/admin/users?${list}`), api(`/admin/stats?${scope}`)])
      .then(([u, s]) => { setData(u); setStats(s.counts); })
      .catch((e) => setError(e.message));
  }, [tab, ward, society, q]);
  useEffect(() => { setData(null); load(); }, [load]);

  const place = society ? wardSocieties.find((s) => s._id === society)?.name : ward ? `ward ${ward}` : "";

  return (
    <Shell sidebar={<AdminNav />}>
      <h1 className="mb-4 font-display text-2xl">Members</h1>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="w-36">
          <label className="label" htmlFor="fw">Ward</label>
          <select id="fw" className="input" value={ward} onChange={(e) => { setWard(e.target.value); setSociety(""); }}>
            <option value="">All wards</option>
            {wards.map((w) => <option key={w} value={w}>Ward {w}</option>)}
          </select>
        </div>
        <div className="w-48">
          <label className="label" htmlFor="fs">Society</label>
          <select id="fs" className="input" value={society} onChange={(e) => setSociety(e.target.value)} disabled={!ward}>
            <option value="">{ward ? "All societies" : "Choose a ward first"}</option>
            {wardSocieties.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </div>
        <div className="min-w-[12rem] flex-1">
          <label className="label" htmlFor="fq">Search</label>
          <input id="fq" type="search" placeholder="Name or email" className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="mb-3 flex gap-2" role="tablist">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-sm capitalize ${tab === t ? "bg-pine text-white" : "bg-white text-ink hover:bg-pine-soft"}`}>
            {t}{stats ? ` (${stats[t]})` : ""}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="text-ink/60">Loading…</p>}
      {data && !data.users.length && <p className="text-ink/70">No {tab} members{place ? ` in ${place}` : ""}{q ? ` matching "${q}"` : ""}.</p>}
      {data && data.users.length > 0 && (
        <>
          <p className="mb-2 text-sm text-ink/60">
            Showing {data.users.length}{data.total > data.users.length ? ` of ${data.total}` : ""} {tab} {data.total === 1 ? "member" : "members"}{place ? ` in ${place}` : ""}
          </p>
          <ul className="divide-y divide-ink/10 rounded-lg bg-white">
            {data.users.map((m) => <MemberRow key={m._id} m={m} onChange={load} />)}
          </ul>
        </>
      )}
    </Shell>
  );
}

export default function Admin() {
  return <Protected admin><Dashboard /></Protected>;
}
