"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { INDIAN_STATES } from "@/lib/types";

export default function ProfileForm({ userId, initial }: { userId: string; initial: any }) {
  const [f, setF] = useState({ full_name: initial?.full_name ?? "", phone: initial?.phone ?? "",
    whatsapp: initial?.whatsapp ?? "", address: initial?.address ?? "", city: initial?.city ?? "",
    state: initial?.state ?? "", pin_code: initial?.pin_code ?? "" });
  const [msg, setMsg] = useState("");
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="card mt-6 space-y-4 p-6" onSubmit={async (e) => {
      e.preventDefault();
      const supabase = supabaseBrowser();
      if (!supabase) return setMsg("Login is not configured yet.");
      const { error } = await supabase.from("profiles").upsert({ id: userId, ...f, updated_at: new Date().toISOString() });
      setMsg(error ? `Could not save: ${error.message}` : "Saved. These details will prefill your checkout.");
    }}>
      <h2 className="font-display text-xl">My delivery details</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Full name</label><input className="input" value={f.full_name} onChange={set("full_name")} /></div>
        <div><label className="label">Mobile</label><input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} /></div>
        <div><label className="label">WhatsApp (optional)</label><input className="input" inputMode="tel" value={f.whatsapp} onChange={set("whatsapp")} /></div>
        <div><label className="label">PIN code</label><input className="input" inputMode="numeric" maxLength={6} value={f.pin_code} onChange={set("pin_code")} /></div>
      </div>
      <div><label className="label">Address</label><textarea className="input" rows={2} value={f.address} onChange={set("address")} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">City</label><input className="input" value={f.city} onChange={set("city")} /></div>
        <div><label className="label">State</label>
          <select className="input" value={f.state} onChange={set("state")}><option value="">Select state</option>
            {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
      </div>
      {msg && <p className="rounded-xl bg-blush/70 px-4 py-3 text-sm">{msg}</p>}
      <button className="btn-primary">Save details</button>
    </form>
  );
}
