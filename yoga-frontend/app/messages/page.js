"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Protected from "@/components/Protected";
import Shell from "@/components/Shell";
import AdminNav from "@/components/AdminNav";
import MemberNav from "@/components/MemberNav";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const time = (d) => new Date(d).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" });
const day = (d) => new Date(d).toLocaleDateString("en-GB", { dateStyle: "medium" });

function Chat({ ward }) {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(false);
  const [menuFor, setMenuFor] = useState(null); // id of the message whose options menu is open
  const socketRef = useRef(null);
  const listRef = useRef(null);
  const stick = useRef(true); // keep the view pinned to the newest message

  useEffect(() => {
    let alive = true;
    setMessages([]); setError(""); stick.current = true;
    api(`/messages?ward=${ward}`)
      .then((d) => alive && (setMessages(d.messages), setHasMore(d.hasMore)))
      .catch((e) => alive && setError(e.message));

    const socket = io(BASE, { withCredentials: true });
    socketRef.current = socket;
    socket.on("connect", () =>
      socket.emit("join", ward, (r) => (r?.error ? setError(r.error) : (setError(""), setOnline(true))))
    );
    socket.on("connect_error", (e) => { setOnline(false); setError(e.message.includes("poll") ? "Can't reach the chat server" : e.message); });
    socket.on("disconnect", () => setOnline(false));
    socket.on("message:new", (m) => m.ward === ward && setMessages((p) => (p.some((x) => x._id === m._id) ? p : [...p, m])));
    socket.on("message:deleted", ({ id }) => setMessages((p) => p.filter((x) => x._id !== id)));
    return () => { alive = false; socket.disconnect(); };
  }, [ward]);

  useEffect(() => {
    const el = listRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!menuFor) return;
    const close = () => setMenuFor(null);
    const esc = (e) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, [menuFor]);

  const onScroll = () => {
    const el = listRef.current;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    stick.current = true;
    socketRef.current?.emit("message", { ward, text: t }, (r) => (r?.error ? setError(r.error) : (setError(""), setText(""))));
  };

  const older = async () => {
    stick.current = false;
    try {
      const d = await api(`/messages?ward=${ward}&before=${encodeURIComponent(messages[0].createdAt)}`);
      setMessages((p) => [...d.messages, ...p]);
      setHasMore(d.hasMore);
    } catch (e) { setError(e.message); }
  };

  const del = async (m) => {
    if (!window.confirm("Delete this message for everyone?")) return;
    try { await api(`/messages/${m._id}`, { method: "DELETE" }); } catch (e) { setError(e.message); }
  };

  return (
    <div className="flex h-[70vh] flex-col rounded-lg bg-white">
      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2">
        <h2 className="font-medium">Ward {ward} chat</h2>
        <span className={`text-sm ${online ? "text-pine" : "text-ink/50"}`}>{online ? "Connected" : "Connecting…"}</span>
      </div>
      <div ref={listRef} onScroll={onScroll} className="flex-1 space-y-3 overflow-y-auto p-4">
        {hasMore && <button onClick={older} className="btn-quiet mx-auto block">Load older messages</button>}
        {!messages.length && !error && <p className="text-center text-ink/60">No messages yet. Say hello to your ward.</p>}
        {messages.map((m, i) => {
          const mine = m.sender?._id === user.id;
          const newDay = i === 0 || day(messages[i - 1].createdAt) !== day(m.createdAt);
          return (
            <div key={m._id}>
              {newDay && <p className="my-2 text-center text-xs text-ink/50">{day(m.createdAt)}</p>}
              <div className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                {m.sender && <img src={m.sender.photoUrl} alt="" className="h-8 w-8 rounded-full object-cover" />}
                <div className={`max-w-[75%] rounded-lg px-3 py-2 ${mine ? "bg-pine text-white" : "bg-mist"}`}>
                  {!mine && <p className="text-xs font-medium text-pine">{m.sender ? `${m.sender.firstName} ${m.sender.lastName}` : "Former member"}{m.sender?.role === "admin" ? " (admin)" : ""}</p>}
                  <p className="whitespace-pre-wrap break-words">{m.text}</p>
                  <p className={`text-right text-xs ${mine ? "text-white/70" : "text-ink/50"}`}>{time(m.createdAt)}</p>
                </div>
                {isAdmin && (
                  <div className="relative">
                    <button onClick={(e) => { e.stopPropagation(); setMenuFor(menuFor === m._id ? null : m._id); }}
                      aria-label="Message options" aria-haspopup="menu" aria-expanded={menuFor === m._id}
                      className="rounded p-1 text-ink/50 hover:bg-mist hover:text-ink">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" /></svg>
                    </button>
                    {menuFor === m._id && (
                      <div role="menu" className={`absolute z-10 w-40 rounded-md border border-ink/10 bg-white py-1 shadow ${mine ? "left-0" : "right-0"} ${i >= messages.length - 2 ? "bottom-full mb-1" : "top-full mt-1"}`}>
                        <button role="menuitem" onClick={() => { setMenuFor(null); del(m); }} className="block w-full px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50">Delete message</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {error && <p className="error mx-4 mb-2">{error}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-ink/10 p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Write a message" aria-label="Message" className="input" />
        <button className="btn-primary" disabled={!online}>Send</button>
      </form>
    </div>
  );
}

function Page() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const approved = isAdmin || user.status === "approved";
  const [wardInput, setWardInput] = useState("");
  const [adminWard, setAdminWard] = useState(null);
  const ward = isAdmin ? adminWard : user.ward;

  return (
    <Shell sidebar={isAdmin ? <AdminNav /> : <MemberNav approved={approved} />}>
      <h1 className="mb-4 font-display text-2xl">Messages</h1>
      {!approved && <p className="rounded-lg bg-white p-4 text-ink/80">Chat opens once an admin approves your account.</p>}
      {isAdmin && (
        <form onSubmit={(e) => { e.preventDefault(); const w = Number(wardInput); if (Number.isInteger(w) && w > 0) setAdminWard(w); }} className="mb-4 flex items-end gap-3">
          <div className="w-32"><label className="label" htmlFor="w">Ward</label><input id="w" type="number" min="1" required className="input" value={wardInput} onChange={(e) => setWardInput(e.target.value)} /></div>
          <button className="btn-quiet">Open chat</button>
        </form>
      )}
      {approved && ward && <Chat key={ward} ward={ward} />}
    </Shell>
  );
}

export default function Messages() {
  return <Protected><Page /></Protected>;
}
