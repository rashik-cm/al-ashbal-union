import { db } from "@/lib/db";
export async function GET(req:Request, { params }:{ params:Promise<{id:string}> }) {
  const { id } = await params;
  const m = /^[0-9a-f-]{36}$/.test(id) && (await db.query("select mime,data from media where id=$1", [id])).rows[0];
  if (!m) return new Response("Not found", { status:404 });
  const size = m.data.length; const headers: Record<string,string> = { "Content-Type":m.mime, "X-Content-Type-Options":"nosniff", "Accept-Ranges":"bytes" };
  // phones (notably iPhone) only play video when byte ranges are supported
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (!r) return new Response(new Uint8Array(m.data), { headers });
  const start = Number(r[1]); const end = Math.min(r[2] ? Number(r[2]) : size-1, size-1);
  if (start > end) return new Response(null, { status:416, headers:{ "Content-Range":`bytes */${size}` } });
  headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  return new Response(new Uint8Array(m.data.subarray(start,end+1)), { status:206, headers });
}
