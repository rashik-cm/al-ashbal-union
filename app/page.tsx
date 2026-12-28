import { cookies } from "next/headers"; import { menu } from "@/lib/i18n"; import { getSettings } from "@/lib/settings"; import { db, cols, live, sections, Item } from "@/lib/db";
export default async function Home() {
  const lang = (await cookies()).get("lang")?.value ?? "en"; const i = Math.max(0, ["en","ml","ar"].indexOf(lang));
  const s = await getSettings();
  const rows = (await db.query<Item>(`select ${cols} from content where ${live} and lang in('all',$1) order by publish_at desc limit 100`, [lang])).rows;
  const hero = rows.find(r=>r.type==="home");
  return <>
    <section className="hero">{s.hero_video && <video src={s.hero_video} autoPlay muted loop playsInline aria-hidden="true" />}<img src={s.logo} alt="" width={204} height={192} className="crest" /><p lang="ar" dir="rtl">{s.name_ar}</p><h1>{hero?.title ?? s.name}</h1><p>{hero?.summary ?? "[Union introduction to be provided]"}</p></section>
    {["notices","news","activities","events","achievements"].map(t => <section key={t}><h2>{menu[t]?.[i] ?? sections[t]}</h2>
      {rows.filter(r=>r.type===t).slice(0,3).map(r=><article key={r.id}><h3><a href={`/${t}/${r.id}`}>{r.title}</a></h3><p>{r.summary}</p></article>)}
      {!rows.some(r=>r.type===t) && <p>{["Nothing published yet.","ഒന്നും പ്രസിദ്ധീകരിച്ചിട്ടില്ല.","لم يُنشر شيء بعد."][i]}</p>}</section>)}
  </>;
}
