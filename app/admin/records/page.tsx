import { redirect } from "next/navigation"; import { revalidatePath } from "next/cache";
import { db } from "@/lib/db"; import { requireUser, log } from "@/lib/auth"; import { kinds } from "@/lib/records";
async function change(f:FormData) {
  "use server";
  const u = await requireUser(); const kind = String(f.get("kind"));
  if (!kinds[kind]?.roles.includes(u.role)) redirect("/admin");
  if (f.get("id")) await db.query("delete from records where id=$1 and kind=$2", [Number(f.get("id")),kind]);
  else await db.query("insert into records(kind,title,detail,amount,day) values($1,$2,$3,$4,$5)", [kind, String(f.get("title")).slice(0,200), String(f.get("detail")).slice(0,20000), Number(f.get("amount"))||0, f.get("day")||null]);
  await log(u.email, `${f.get("id")?"deleted":"added"} ${kind} record`); revalidatePath("/admin/records");
}
export default async function Records({ searchParams }:{ searchParams:Promise<{kind?:string}> }) {
  const u = await requireUser(); const mine = Object.keys(kinds).filter(k=>kinds[k].roles.includes(u.role));
  const { kind = mine[0] } = await searchParams; if (!mine.includes(kind)) redirect("/admin");
  const rows = (await db.query("select *,day::text d from records where kind=$1 order by id desc", [kind])).rows;
  const k = kinds[kind];
  return <><h1>{k.label}</h1><p className="row">{mine.map(m=><a key={m} href={`?kind=${m}`}>{kinds[m].label}</a>)}<a href="/admin">Dashboard</a></p>
    <form action={change} className="form" key={kind}><input type="hidden" name="kind" value={kind}/><label>{k.title}<input name="title" required /></label>
      <label>{k.detail}<textarea name="detail" rows={4}/></label>
      {kind==="account" && <label>Amount (use minus for spending)<input name="amount" type="number" step="0.01" required /></label>}
      <label>Date<input name="day" type="date"/></label><button>Add</button></form>
    {kind==="account" && <h2>Balance: ₹{rows.reduce((t,r)=>t+Number(r.amount),0).toFixed(2)}</h2>}
    {rows.map(r=><form action={change} className="row" key={r.id}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={r.id}/>
      <span>{r.d} <strong>{r.title}</strong> {kind==="account" && `₹${r.amount}`} {r.detail}</span><details><summary>Delete</summary><button>Confirm delete</button></details></form>)}</>;
}
