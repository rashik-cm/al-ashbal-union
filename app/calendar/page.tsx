import { db, cols, live, Item } from "@/lib/db";
export default async function Calendar({ searchParams }:{ searchParams:Promise<{m?:string}> }) {
  const q = (await searchParams).m ?? "";
  const m = /^20\d\d-(0[1-9]|1[0-2])$/.test(q) ? q : new Date(Date.now()+19800000).toISOString().slice(0,7);
  const [y,mo] = m.split("-").map(Number); const step = (n:number) => new Date(Date.UTC(y,mo-1+n,1)).toISOString().slice(0,7);
  const rows = (await db.query<Item>(`select ${cols} from content where ${live} and type in('events','activities') and to_char(event_date,'YYYY-MM')=$1 order by event_date`, [m])).rows;
  return <><h1>{new Date(Date.UTC(y,mo-1,1)).toLocaleDateString("en",{month:"long",year:"numeric",timeZone:"UTC"})}</h1>
    <p className="row"><a href={`?m=${step(-1)}`}>Previous month</a><a href={`?m=${step(1)}`}>Next month</a></p>
    {rows.map(r=><article key={r.id}><h2><a href={`/${r.type}/${r.id}`}>{r.title}</a></h2><p>{r.event_date}</p></article>)}
    {!rows.length && <p>No events this month.</p>}</>;
}
