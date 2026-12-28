"use server";
import bcrypt from "bcryptjs"; import { redirect } from "next/navigation"; import { revalidatePath } from "next/cache";
import { db } from "@/lib/db"; import { allowed, startSession, endSession, requireUser, log } from "@/lib/auth";
const str = (f:FormData, k:string, max=200) => String(f.get(k) ?? "").trim().slice(0,max);
const url = (f:FormData, k:string) => { const v = str(f,k,1000); if (v && !v.startsWith("https://") && !/^\/media\/[0-9a-f-]{36}$/.test(v)) throw new Error("Links must start with https://"); return v || null; };

// file type is decided by the file's own first bytes, never by its name
async function upload(f:FormData, k:string) {
  const file = f.get(k); if (!(file instanceof File) || !file.size) return null;
  if (file.size > 5_000_000) throw new Error("Files must be 5 MB or smaller");
  const data = Buffer.from(await file.arrayBuffer()); const head = data.subarray(0,4).toString("hex");
  const mime = head.startsWith("ffd8ff") ? "image/jpeg" : head==="89504e47" ? "image/png" : head==="25504446" ? "application/pdf" : null;
  if (!mime || (k==="image_file" && mime==="application/pdf")) throw new Error("Use a JPG or PNG photo, or a PDF attachment");
  return "/media/" + (await db.query("insert into media(mime,data) values($1,$2) returning id", [mime,data])).rows[0].id as string;
}

export async function login(f:FormData) {
  const email = str(f,"email").toLowerCase();
  const fails = await db.query("select count(*)::int n from audit_logs where actor=$1 and action='login failed' and created_at>now()-interval '15 minutes'", [email]);
  if (fails.rows[0].n >= 5) redirect("/admin/login?error=locked");
  const u = (await db.query("select * from users where email=$1", [email])).rows[0];
  if (!u || !(await bcrypt.compare(String(f.get("password") ?? ""), u.password_hash))) { await log(email,"login failed"); redirect("/admin/login?error=invalid"); }
  await startSession(u.id); await log(email,"login"); redirect("/admin");
}
export async function logout() { await endSession(); redirect("/admin/login"); }

export async function save(f:FormData) {
  const user = await requireUser(); const can = allowed[user.role];
  const id = Number(f.get("id")) || null; const type = str(f,"type"); const title = str(f,"title");
  if (!can.includes(type) || !title) throw new Error("Not permitted, or title missing");
  const when = str(f,"publish_at"); // entered as India Standard Time
  const v = [type,title,str(f,"summary",500),str(f,"body",50000),await upload(f,"image_file") ?? url(f,"image_url"), await upload(f,"doc_file") ?? url(f,"file_url"),str(f,"event_date")||null,
    f.get("status")==="published"?"published":"draft", when ? new Date(when+"+05:30") : new Date(), str(f,"term",20), ["en","ml","ar"].includes(str(f,"lang")) ? str(f,"lang") : "all"];
  if (id) await db.query("update content set type=$1,title=$2,summary=$3,body=$4,image_url=$5,file_url=$6,event_date=$7,status=$8,publish_at=$9,term=$10,lang=$11 where id=$12 and type=any($13)", [...v,id,can]);
  else await db.query("insert into content(type,title,summary,body,image_url,file_url,event_date,status,publish_at,term,lang,author_id) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)", [...v,user.id]);
  await log(user.email, `${id?"updated":"created"} ${type}: ${title}`); revalidatePath("/","layout"); redirect("/admin");
}
export async function remove(f:FormData) {
  const user = await requireUser(); const id = Number(f.get("id"));
  await db.query("delete from content where id=$1 and type=any($2)", [id, allowed[user.role]]);
  await log(user.email, `deleted content ${id}`); revalidatePath("/","layout"); redirect("/admin");
}
export async function message(f:FormData) {
  const user = await requireUser();
  if (!["super_admin","editor"].includes(user.role)) throw new Error("Not permitted");
  const id = Number(f.get("id")); const del = f.get("op")==="delete";
  await db.query(del ? "delete from messages where id=$1" : "update messages set is_read=true where id=$1", [id]);
  await log(user.email, `${del?"deleted":"read"} message ${id}`); revalidatePath("/admin");
}
