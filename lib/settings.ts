import { db } from "./db";
// [key, label, default]. Everything here is editable at /admin/settings.
export const fields: [string,string,string][] = [
  ["name","Union name","Al Ashbal Students’ Union"], ["name_ar","Arabic name","منظمة طلبة الأشبال"],
  ["college","College name","Darul Arqam Islamic Shareeath & Arts College, Perinthalmanna"],
  ["location","Map location","Darul Arqam, Perinthalmanna"], ["phone","Phone",""], ["email","Email",""],
  ["whatsapp","WhatsApp number with country code",""], ["instagram","Instagram link","https://www.instagram.com/al_ashbals/"],
  ["results","Fest results link","https://arqamiyya-fiesta.web.app/"]];
export const files: [string,string,string][] = [["logo","Logo (JPG or PNG)","/logo.png"], ["hero_video","Home banner video (MP4)","/hero.mp4"], ["theme_video","Theme song video (MP4)","/theme.mp4"]];
export async function getSettings() {
  const s: Record<string,string> = Object.fromEntries([...fields,...files].map(([k,,d])=>[k,d]));
  for (const r of (await db.query("select key,value from settings")).rows) s[r.key] = r.value;
  return s;
}
