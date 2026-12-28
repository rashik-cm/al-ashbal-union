import { getSettings } from "@/lib/settings"; import { notFound } from "next/navigation"; import { cookies } from "next/headers"; import { db, cols, live, sections, Item } from "@/lib/db";
export default async function List({ params, searchParams }:{ params:Promise<{section:string}>; searchParams:Promise<{q?:string}> }) {
  const { section } = await params; const { q="" } = await searchParams;
  if (!Object.hasOwn(sections, section)) notFound();
  const lang = (await cookies()).get("lang")?.value ?? "en";
  const rows = (await db.query<Item>(`select ${cols} from content where type=$1 and ${live} and (title ilike $2 or body ilike $2) and lang in('all',$3) order by term desc, publish_at desc`, [section, `%${q}%`, lang])).rows;
  return <><h1>{sections[section]}</h1>
    <form className="row"><input name="q" defaultValue={q} aria-label="Search this section" /><button>Search</button></form>
    {section==="gallery" && <video src={(await getSettings()).theme_video} controls playsInline preload="metadata" className="theme" />}
    <div className={section==="leadership"?"cards":""}>{rows.map(r=><article key={r.id}>{r.term && <small>Committee {r.term}</small>}{r.image_url && (section==="gallery" ? <a href={`#p${r.id}`}><img src={r.image_url} alt={r.title} loading="lazy" /></a> : <img src={r.image_url} alt={r.title} loading="lazy" />)}{section==="gallery" && r.image_url && <a href="#_" id={`p${r.id}`} className="zoom" aria-label="Close photo"><img src={r.image_url} alt={r.title} loading="lazy" /></a>}<h2><a href={`/${section}/${r.id}`}>{r.title}</a></h2><p>{r.summary}</p></article>)}</div>
    {!rows.length && <p>{q ? "No matches. Try another word." : "Official content will appear here once published."}</p>}</>;
}
