import { allow } from "@/lib/limit";
import { redirect } from "next/navigation"; import { db } from "@/lib/db"; import { getSettings } from "@/lib/settings";
async function send(f:FormData) {
  "use server";
  if (!(await allow("contact"))) redirect("/contact?sent=wait");
  const [name,email,message] = ["name","email","message"].map(k=>String(f.get(k)??"").trim().slice(0,3000));
  if (f.get("website")) redirect("/contact?sent=1"); // spam trap
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) redirect("/contact?sent=0");
  await db.query("insert into messages(name,email,message) values($1,$2,$3)", [name,email,message]);
  redirect("/contact?sent=1");
}
export default async function Contact({ searchParams }:{ searchParams:Promise<{sent?:string}> }) {
  const { sent } = await searchParams;
  const s = await getSettings(); const wa = s.whatsapp.replace(/\D/g,"");
  return <>{wa && <p><a href={`https://wa.me/${wa}`}>WhatsApp us</a></p>}{s.phone && <p>Phone: {s.phone}</p>}{s.email && <p>Email: <a href={`mailto:${s.email}`}>{s.email}</a></p>}<p>{s.location}</p><form action={send} className="form"><h1>Contact and feedback</h1>
    {sent && <p role="status">{sent==="wait" ? "Too many messages just now. Please try again in a few minutes." : sent==="1" ? "Message sent." : "Enter your name, a valid email and a message."}</p>}
    <label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label>
    <label>Message<textarea name="message" rows={6} required /></label>
    <input name="website" tabIndex={-1} autoComplete="off" hidden /><button>Send message</button></form>
    <iframe className="map" title="College location" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(s.location)}&output=embed`} /></>;
}
