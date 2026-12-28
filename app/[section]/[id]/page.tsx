import { notFound } from "next/navigation"; import { headers } from "next/headers"; import { db, cols, live, Item } from "@/lib/db";
export default async function Detail({ params }:{ params:Promise<{section:string;id:string}> }) {
  const { section, id } = await params; if (!/^\d{1,9}$/.test(id)) notFound();
  const r = (await db.query<Item>(`select ${cols} from content where id=$1 and type=$2 and ${live}`, [id, section])).rows[0];
  if (!r) notFound();
  const page = `https://${(await headers()).get("host")}/${section}/${id}`;
  return <article><h1>{r.title}</h1><p>{r.event_date}</p>{r.image_url && <img src={r.image_url} alt={r.title} />}
    <p><a href={`https://wa.me/?text=${encodeURIComponent(r.title+" "+page)}`} target="_blank" rel="noopener">Share on WhatsApp</a></p>
    <p><strong>{r.summary}</strong></p><p className="body">{r.body}</p>{r.file_url && <a href={r.file_url}>Open attachment</a>}</article>;
}
