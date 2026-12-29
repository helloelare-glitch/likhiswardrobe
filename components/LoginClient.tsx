"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser, authConfigured, safeNext } from "@/lib/supabase-browser";

export default function LoginClient({ admin = false }: { admin?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const next = safeNext(params.get("next"), admin ? "/admin" : "/my-orders");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [email, setEmail] = useState(admin ? "likhiswardrobe@gmail.com" : "");
  const [emailSent, setEmailSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = supabaseBrowser();

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(next);
    });
  }, [supabase, next, router]);

  if (!authConfigured() || !supabase) return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <h1 className="font-display text-2xl">{admin ? "Admin login" : "Login"}</h1>
      <p className="mt-3 text-sm text-cocoa/75">
        Login is not configured yet. The store owner needs to connect Supabase
        and enable Google / mobile OTP login (see README). You can still browse
        the full collection — no fake login, and no order can be placed until
        setup is complete.
      </p>
    </div>
  );

  const callbackUrl = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  async function google() {
    setBusy(true); setMsg("");
    const { error } = await supabase!.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) { setBusy(false); setMsg(`Google login could not start: ${error.message}. The Google provider may not be enabled in Supabase yet.`); }
  }
  async function sendOtp() {
    const digits = mobile.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) return setMsg("Please enter a valid 10-digit Indian mobile number.");
    setBusy(true); setMsg("");
    const { error } = await supabase!.auth.signInWithOtp({ phone: `+91${digits}` });
    setBusy(false);
    if (error) return setMsg(`Could not send OTP: ${error.message}. Mobile OTP needs an SMS provider configured in Supabase — please use Continue with Google meanwhile.`);
    setOtpSent(true); setResendIn(30); setMsg(`OTP sent to +91 ${digits}. It is valid for a few minutes.`);
  }
  async function verifyOtp() {
    const digits = mobile.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^\d{6}$/.test(otp.trim())) return setMsg("Please enter the 6-digit OTP from your SMS.");
    setBusy(true); setMsg("");
    const { error } = await supabase!.auth.verifyOtp({ phone: `+91${digits}`, token: otp.trim(), type: "sms" });
    setBusy(false);
    if (error) return setMsg(`OTP did not match: ${error.message}. Please check and try again, or resend.`);
    router.replace(next); router.refresh();
  }
  async function emailLink() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setMsg("Please enter a valid email address.");
    setBusy(true); setMsg("");
    const { error } = await supabase!.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: callbackUrl() },
    });
    setBusy(false);
    if (error) return setMsg(`Could not send login link: ${error.message}`);
    setEmailSent(true); setMsg(`Login link sent to ${email.trim()}. Open it on this device to continue.`);
  }

  return (
    <div className="card mx-auto mt-10 max-w-md space-y-5 p-8">
      <div className="text-center">
        <h1 className="font-display text-2xl">{admin ? "Admin login" : "Welcome to LikhisWardrobe"}</h1>
        <p className="mt-1 text-sm text-cocoa/65">
          {admin ? "Only likhiswardrobe@gmail.com can open the dashboard." : "Login to place your order and track it in My Orders."}
        </p>
      </div>
      <button onClick={google} disabled={busy} className="btn-primary w-full !py-3.5">
        <span className="mr-2 font-bold">G</span> Continue with Google
      </button>
      <div className="flex items-center gap-3 text-xs text-cocoa/50"><hr className="flex-1 border-beige" />or<hr className="flex-1 border-beige" /></div>
      {!admin && (
        <div className="space-y-3">
          <div>
            <label className="label">Login with mobile number</label>
            <div className="flex gap-2">
              <span className="input !w-16 text-center">+91</span>
              <input className="input" inputMode="tel" maxLength={10} placeholder="10-digit mobile"
                value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} />
            </div>
          </div>
          {!otpSent ? (
            <button onClick={sendOtp} disabled={busy} className="btn-outline w-full !py-3">Send OTP</button>
          ) : (
            <>
              <div>
                <label className="label">Enter 6-digit OTP</label>
                <input className="input text-center !text-lg tracking-[0.4em]" inputMode="numeric" maxLength={6}
                  value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" />
              </div>
              <button onClick={verifyOtp} disabled={busy} className="btn-primary w-full !py-3.5">Verify &amp; Login</button>
              <button onClick={sendOtp} disabled={busy || resendIn > 0} className="w-full text-sm font-semibold text-gold disabled:opacity-50">
                {resendIn > 0 ? `Resend OTP in ${resendIn}s` : "Resend OTP"}
              </button>
            </>
          )}
          <p className="text-xs text-cocoa/55">Mobile OTP works after the store enables an SMS provider in Supabase. Google login works as soon as the Google provider is enabled.</p>
        </div>
      )}
      <div className="space-y-3 border-t border-beige pt-4">
        <div>
          <label className="label">{admin ? "Admin email login link" : "Or login with email link"}</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <button onClick={emailLink} disabled={busy} className="btn-outline w-full !py-3">
          {emailSent ? "Send login link again" : "Email me a login link"}
        </button>
      </div>
      {msg && <p className="rounded-xl bg-blush/70 px-4 py-3 text-sm">{msg}</p>}
    </div>
  );
}
