"use client";
import { useCallback, useEffect, useState } from "react";
import Protected from "@/components/Protected";
import Shell from "@/components/Shell";
import AdminNav from "@/components/AdminNav";
import MemberNav from "@/components/MemberNav";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

const mmss = (s) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

function UploadForm({ onDone }) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) return setError("Choose an audio file");
    if (file.size > 20 * 1024 * 1024) return setError("File must be under 20 MB");
    const form = new FormData();
    form.append("title", title);
    form.append("audio", file);
    setBusy(true);
    try {
      await api("/tracks", { method: "POST", form });
      setTitle(""); setFile(null); e.target.reset(); onDone();
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4">
      {error && <p className="error w-full">{error}</p>}
      <div className="min-w-[10rem] flex-1"><label className="label" htmlFor="tt">Track title</label><input id="tt" required className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div><label className="label" htmlFor="tf">Audio (MP3, WAV, OGG or M4A, under 20 MB)</label><input id="tf" type="file" accept="audio/*" className="text-sm" onChange={(e) => setFile(e.target.files[0] || null)} /></div>
      <button className="btn-primary" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button>
    </form>
  );
}

function Page() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const approved = isAdmin || user.status === "approved";
  const [tracks, setTracks] = useState(null);
  const [current, setCurrent] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/tracks").then((d) => setTracks(d.tracks)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { if (approved) load(); }, [approved, load]);

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    try { await api(`/tracks/${t._id}`, { method: "DELETE" }); setCurrent(null); load(); } catch (e) { setError(e.message); }
  };

  const playing = current !== null && tracks?.[current];

  return (
    <Shell sidebar={isAdmin ? <AdminNav /> : <MemberNav approved={approved} />}>
      <h1 className="mb-4 font-display text-2xl">Meditation music</h1>
      {!approved && <p className="rounded-lg bg-white p-4 text-ink/80">Music opens once an admin approves your account.</p>}
      {isAdmin && <UploadForm onDone={load} />}
      {error && <p className="error mb-4">{error}</p>}
      {playing && (
        <div className="mb-4 rounded-lg bg-pine p-4 text-white">
          <p className="mb-2 font-medium">{playing.title}</p>
          <audio key={playing._id} src={playing.audioUrl} controls autoPlay className="w-full"
            onEnded={() => setCurrent((i) => (i + 1 < tracks.length ? i + 1 : null))} />
        </div>
      )}
      {approved && !tracks && !error && <p className="text-ink/60">Loading…</p>}
      {tracks && !tracks.length && <p className="text-ink/70">No tracks yet.{isAdmin ? " Upload the first one above." : " The admin will add some soon."}</p>}
      {tracks?.length > 0 && (
        <ul className="divide-y divide-ink/10 rounded-lg bg-white">
          {tracks.map((t, i) => (
            <li key={t._id} className="flex items-center gap-3 p-3">
              <button onClick={() => setCurrent(i)} aria-label={`Play ${t.title}`}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${current === i ? "bg-pine text-white" : "bg-pine-soft text-pine hover:bg-pine hover:text-white"}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </button>
              <span className="min-w-0 flex-1 truncate">{t.title}</span>
              <span className="text-sm text-ink/50">{mmss(t.duration)}</span>
              {isAdmin && (
                <button onClick={() => remove(t)} aria-label={`Delete ${t.title}`} className="rounded p-1.5 text-ink/50 hover:bg-red-50 hover:text-red-700">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" /></svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

export default function Music() {
  return <Protected><Page /></Protected>;
}
