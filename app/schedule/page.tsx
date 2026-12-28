import { db, live } from "@/lib/db";
export default async function Schedule() {
  const rows = (await db.query(`select id,title,summary,body,event_date::text d from content where type='schedule' and ${live} order by event_date, body, summary`)).rows;
  const stages = [...new Set(rows.map(r=>r.summary as string))].sort();
  return <><h1>Programme schedule</h1>{stages.map(s=><section key={s}><h2>{s || "Stage to be announced"}</h2>{rows.filter(r=>r.summary===s).map(r=><p key={r.id}>{r.d} {r.body} : {r.title}</p>)}</section>)}
    {!rows.length && <p>Schedule will appear once published.</p>}</>;
}
