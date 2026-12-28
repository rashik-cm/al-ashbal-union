import { allow } from "@/lib/limit";
import { redirect } from "next/navigation"; import { db } from "@/lib/db";
async function send(f:FormData) {
  "use server";
  if (!(await allow("register"))) redirect("/register?msg=wait");
  if (f.get("website")) redirect("/register?msg=ok"); // spam trap
  const [name,klass,programme,phone] = ["name","class","programme","phone"].map(k=>String(f.get(k)??"").trim().slice(0,120));
  if (!name || !klass || !programme || !/^\+?[\d ]{10,15}$/.test(phone)) redirect("/register?msg=bad");
  await db.query("insert into registrations(name,class,programme,phone) values($1,$2,$3,$4) returning id", [name,klass,programme,phone]).then(x=>redirect("/register?msg=ok&no="+(100+x.rows[0].id)));
}
export default async function Register({ searchParams }:{ searchParams:Promise<{msg?:string; no?:string}> }) {
  const { msg, no } = await searchParams;
  return <form action={send} className="form"><h1>Programme registration</h1>
    {msg && <p role="status">{msg==="wait" ? "Too many messages just now. Please try again in a few minutes." : msg==="ok" ? `Registration received. Chest number: ${no ?? ""}` : "Fill in every field with a valid phone number."}</p>}
    <label>Name<input name="name" required /></label><label>Class<input name="class" required /></label>
    <label>Programme or competition<input name="programme" required /></label><label>Phone<input name="phone" type="tel" required /></label>
    <p>Your details are seen only by union administrators.</p>
    <input name="website" tabIndex={-1} autoComplete="off" hidden /><button>Register</button></form>;
}
