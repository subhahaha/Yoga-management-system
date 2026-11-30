"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import PasswordInput from "@/components/PasswordInput";

const empty = { firstName: "", middleName: "", lastName: "", email: "", password: "", ward: "", society: "", tole: "" };

export default function Signup() {
  const [f, setF] = useState(empty);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [societies, setSocieties] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  // Societies are listed per ward, so reload them whenever the ward changes
  useEffect(() => {
    setF((p) => ({ ...p, society: "" }));
    const w = Number(f.ward);
    if (!Number.isInteger(w) || w < 1) return setSocieties([]);
    api(`/societies?ward=${w}`).then((d) => setSocieties(d.societies)).catch(() => setSocieties([]));
  }, [f.ward]);

  const pickPhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setError("Photo must be under 2 MB");
    setError("");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!photo) return setError("Please add your photo");
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => form.append(k, v));
    form.append("photo", photo);
    setBusy(true);
    try {
      await api("/auth/signup", { method: "POST", form });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  if (done)
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
        <h1 className="font-display text-2xl text-pine">You are signed up</h1>
        <p className="my-3 text-ink/80">An admin will check your details and approve your account. You can log in now, but events and chat appear only after approval.</p>
        <Link href="/login" className="btn-primary">Go to log in</Link>
      </main>
    );

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-display text-3xl text-pine">Join Morning Yoga</h1>
      <p className="mb-6 mt-1 text-ink/70">Your ward and society decide which morning sessions and events you see.</p>
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="error">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="fn">First name</label><input id="fn" required className="input" value={f.firstName} onChange={set("firstName")} /></div>
          <div><label className="label" htmlFor="mn">Middle name</label><input id="mn" placeholder="Optional" className="input" value={f.middleName} onChange={set("middleName")} /></div>
          <div><label className="label" htmlFor="ln">Last name</label><input id="ln" required className="input" value={f.lastName} onChange={set("lastName")} /></div>
        </div>
        <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" required className="input" value={f.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="pw">Password (at least 8 characters)</label><PasswordInput id="pw" minLength={8} value={f.password} onChange={set("password")} autoComplete="new-password" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="wd">Ward number</label><input id="wd" type="number" min="1" required className="input" value={f.ward} onChange={set("ward")} /></div>
          <div>
            <label className="label" htmlFor="so">Society</label>
            <select id="so" required className="input" value={f.society} onChange={set("society")} disabled={!societies.length}>
              <option value="">{f.ward ? (societies.length ? "Choose your society" : "No societies in this ward yet") : "Enter your ward first"}</option>
              {societies.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div><label className="label" htmlFor="to">Tole or street (optional)</label><input id="to" className="input" value={f.tole} onChange={set("tole")} /></div>
        <div className="flex items-center gap-4">
          {preview ? <img src={preview} alt="Your photo" className="h-20 w-20 rounded-full object-cover" /> : <div className="h-20 w-20 rounded-full bg-pine-soft" />}
          <div>
            <label className="label" htmlFor="ph">Your photo (JPG, PNG or WEBP, under 2 MB)</label>
            <input id="ph" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} className="text-sm" />
          </div>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing up…" : "Sign up"}</button>
      </form>
      <p className="mt-5 text-sm text-ink/70">Already a member? <Link href="/login" className="font-medium text-pine underline">Log in</Link></p>
    </main>
  );
}
