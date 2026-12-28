import "./globals.css"; import type { Metadata } from "next"; import { cookies } from "next/headers"; import { getSettings } from "@/lib/settings"; import { menu } from "@/lib/i18n";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title:"Al Ashbal Students’ Union", description:"Official website of Al Ashbal Students’ Union" };
export default async function Layout({ children }:{ children:React.ReactNode }) {
  const lang = (await cookies()).get("lang")?.value ?? "en"; const i = Math.max(0, ["en","ml","ar"].indexOf(lang));
  const s = await getSettings();
  return <html lang={["en","ml","ar"][i]} dir={i===2?"rtl":"ltr"}><body>
    <header><div className="top"><a className="brand" href="/"><img src={s.logo} alt="" className="logo" width={64} height={60} />{s.name}</a>
      <span><a href="/lang?l=en">English</a> <a href="/lang?l=ml">മലയാളം</a> <a href="/lang?l=ar">العربية</a></span></div>
      <nav><a href="/">{["Home","ഹോം","الرئيسية"][i]}</a>{["about","leadership","news","gallery"].map(k=><a key={k} href={`/${k}`}>{menu[k][i]}</a>)}
        <a href={s.results} target="_blank" rel="noopener">{["Fest results","ഫെസ്റ്റ് ഫലങ്ങൾ","نتائج المهرجان"][i]}</a><a href="/contact">{menu.contact[i]}</a>
        <details className="more"><summary>{["More","കൂടുതൽ","المزيد"][i]} ▾</summary><div>{Object.entries(menu).filter(([k])=>!["about","leadership","news","gallery","contact"].includes(k)).map(([k,v])=><a key={k} href={`/${k}`}>{v[i]}</a>)}</div></details></nav></header>
    <main>{children}</main><footer>{s.instagram && <><a href={s.instagram} target="_blank" rel="noopener">Instagram</a><br /></>}{s.name}. {s.college}</footer>
  </body></html>;
}
