import { redirect } from "next/navigation"; import { revalidatePath } from "next/cache";
import { db } from "@/lib/db"; import { requireUser, log } from "@/lib/auth";
async function remove(f:FormData) {
  "use server";
  const u = await requireUser(); if (!["super_admin","editor"].includes(u.role)) redirect("/admin");
  await db.query("delete from registrations where id=$1", [Number(f.get("id"))]);
  await log(u.email,"deleted a registration"); revalidatePath("/admin/registrations");
}
export default async function Page() {
  const u = await requireUser(); if (!["super_admin","editor"].includes(u.role)) redirect("/admin");
  const rows = (await db.query("select * from registrations order by programme, id")).rows;
  return <><h1>Registrations ({rows.length})</h1><p><a href="/admin/registrations/cards">Chest number cards</a> | <a href="/admin">Back to dashboard</a> | <a href="/admin/registrations/csv">Download for Excel (CSV)</a></p>
    {rows.map(r=><form action={remove} className="row" key={r.id}><input type="hidden" name="id" value={r.id}/><span>#{100+r.id} {r.programme}: {r.name}, {r.class}, {r.phone}</span>
      <details><summary>Delete</summary><button>Confirm delete</button></details></form>)}</>;
}
