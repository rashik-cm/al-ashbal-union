import { redirect } from "next/navigation"; import { revalidatePath } from "next/cache";
import { db } from "@/lib/db"; import { requireUser, log } from "@/lib/auth"; import { fields, files, getSettings } from "@/lib/settings";
async function admin() {
  const u = await requireUser(); if (!["super_admin","editor"].includes(u.role)) redirect("/admin"); return u;
}
async function save(f:FormData) {
  "use server";
  const user = await admin();
  const put = (k:string,v:string) => db.query("insert into settings values($1,$2) on conflict(key) do update set value=$2", [k,v]);
  for (const [k] of fields) {
    const v = String(f.get(k) ?? "").trim().slice(0,300);
    if (["instagram","results"].includes(k) && v && !v.startsWith("https://")) redirect("/admin/settings?msg=link");
    await put(k,v);
  }
  for (const [k] of files) {
    const file = f.get(k); if (!(file instanceof File) || !file.size) continue;
    const video = k !== "logo"; const data = Buffer.from(await file.arrayBuffer()); const head = data.subarray(0,4).toString("hex");
    const mime = video ? (data.subarray(4,8).toString()==="ftyp" ? "video/mp4" : null) : head.startsWith("ffd8ff") ? "image/jpeg" : head==="89504e47" ? "image/png" : null;
    if (!mime || data.length > (video ? 20_000_000 : 5_000_000)) redirect("/admin/settings?msg=file");
    const id = (await db.query("insert into media(mime,data) values($1,$2) returning id", [mime,data])).rows[0].id;
    await put(k, "/media/"+id);
  }
  await log(user.email,"updated settings"); revalidatePath("/","layout"); redirect("/admin/settings?msg=saved");
}
export default async function Settings({ searchParams }:{ searchParams:Promise<{msg?:string}> }) {
  await admin(); const s = await getSettings(); const { msg } = await searchParams;
  const text: Record<string,string> = { saved:"Settings saved.", link:"Links must start with https://", file:"Wrong file type or file too large. Logo: 5 MB. Video: MP4, 20 MB." };
  return <form action={save} className="form"><h1>Website settings</h1><a href="/admin">Back to dashboard</a>
    {msg && <p role="status">{text[msg]}</p>}
    {fields.map(([k,label])=><label key={k}>{label}<input name={k} defaultValue={s[k]} /></label>)}
    {files.map(([k,label])=><label key={k}>{label}<input name={k} type="file" accept={k==="logo"?"image/png,image/jpeg":"video/mp4"} /></label>)}
    <button>Save settings</button></form>;
}
