import { db, cols, live, sections, Item } from "@/lib/db";
export default async function Search({ searchParams }:{ searchParams:Promise<{q?:string}> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0,100);
  const rows = q ? (await db.query<Item>(`select ${cols} from content where ${live} and type<>'home' and (title ilike $1 or summary ilike $1 or body ilike $1) order by publish_at desc limit 50`, [`%${q}%`])).rows : [];
  return <><h1>Search</h1><form className="row"><input name="q" defaultValue={q} aria-label="Search the website" /><button>Search</button></form>
    {rows.map(r=><article key={r.id}><h2><a href={`/${r.type}/${r.id}`}>{r.title}</a></h2><p>{sections[r.type]}</p></article>)}
    {q && !rows.length && <p>No matches. Try another word.</p>}</>;
}
