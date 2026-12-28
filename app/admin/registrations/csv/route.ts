import { db } from "@/lib/db"; import { requireUser } from "@/lib/auth";
export async function GET() {
  const u = await requireUser();
  if (!["super_admin","editor"].includes(u.role)) return new Response("Not permitted", { status:403 });
  const rows = (await db.query("select programme,name,class,phone from registrations order by programme, id")).rows;
  // a leading quote stops spreadsheet apps from running typed text as a formula
  const cell = (v:string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'"+v : v).replace(/"/g,'""')}"`;
  const csv = "\uFEFFProgramme,Name,Class,Phone\r\n" + rows.map(r=>[r.programme,r.name,r.class,r.phone].map(cell).join(",")).join("\r\n");
  return new Response(csv, { headers:{ "Content-Type":"text/csv; charset=utf-8", "Content-Disposition":'attachment; filename="registrations.csv"' } });
}
