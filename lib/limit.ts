import { headers } from "next/headers"; import { createHash } from "crypto"; import { db } from "./db";
// Per visitor: 20 sends in 10 minutes (a college network may share one address).
// Per form: 300 an hour, as a backstop if addresses are faked.
export async function allow(form:string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = createHash("sha256").update(ip).digest("hex");
  await db.query("delete from hits where at < now() - interval '1 hour'");
  const n = (await db.query("select count(*) filter (where key=$2 and at > now()-interval '10 minutes')::int mine, count(*)::int total from hits where form=$1", [form,key])).rows[0];
  if (n.mine >= 20 || n.total >= 300) return false;
  await db.query("insert into hits(form,key) values($1,$2)", [form,key]);
  return true;
}
