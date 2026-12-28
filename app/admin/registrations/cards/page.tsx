import { redirect } from "next/navigation"; import { db } from "@/lib/db"; import { requireUser } from "@/lib/auth";
export default async function Cards() {
  const u = await requireUser(); if (!["super_admin","editor"].includes(u.role)) redirect("/admin");
  const rows = (await db.query("select * from registrations order by id")).rows;
  return <><p>Print with your browser’s print menu.</p><div className="cards">{rows.map(r=><article key={r.id}><h2>{100+r.id}</h2><p><strong>{r.name}</strong><br/>{r.class}<br/>{r.programme}</p></article>)}</div></>;
}
