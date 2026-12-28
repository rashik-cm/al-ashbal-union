import { cookies } from "next/headers"; import { redirect } from "next/navigation";
import { createHash, randomBytes } from "crypto"; import { db, sections } from "./db";
const hash = (t:string) => createHash("sha256").update(t).digest("hex");
const all = ["home", ...Object.keys(sections)];
export const allowed: Record<string,string[]> = {
  super_admin: all, editor: all,
  content_manager: ["activities","events","achievements","news","career","publications","departments","downloads","faq","notices","certificates","points","schedule","library","writing"],
  media_manager: ["gallery"], treasurer: [] };
export async function startSession(userId:number) {
  const token = randomBytes(32).toString("hex");
  await db.query("insert into sessions values($1,$2,now()+interval '8 hours')", [hash(token), userId]);
  (await cookies()).set("session", token, { httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"lax", path:"/", maxAge:28800 });
}
export async function requireUser() {
  const token = (await cookies()).get("session")?.value;
  const user = token && (await db.query("select u.id,u.email,u.role from sessions s join users u on u.id=s.user_id where token_hash=$1 and expires_at>now()", [hash(token)])).rows[0];
  if (!user) redirect("/admin/login");
  return user as { id:number; email:string; role:string };
}
export async function endSession() {
  const jar = await cookies(); const t = jar.get("session")?.value;
  if (t) await db.query("delete from sessions where token_hash=$1", [hash(t)]);
  jar.delete("session");
}
export const log = (actor:string, action:string) => db.query("insert into audit_logs(actor,action) values($1,$2)", [actor, action]);
