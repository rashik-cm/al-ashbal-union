import { allow } from "@/lib/limit";
import { redirect } from "next/navigation"; import { db } from "@/lib/db";
async function send(f:FormData) {
  "use server";
  if (!(await allow("submit"))) redirect("/submit?ok=wait");
  if (f.get("website")) redirect("/submit?ok=1");
  const kind = String(f.get("kind")); const get = (k:string,n:number) => String(f.get(k)??"").trim().slice(0,n);
  const name = get("name",120), text = get("text",20000);
  if (!text || !["writing","suggestion","alumni"].includes(kind) || (kind!=="suggestion" && !name)) redirect("/submit?ok=0");
  if (kind==="writing") await db.query("insert into content(type,title,summary,body) values('writing',$1,$2,$3)", [get("title",200)||"Untitled",name,text]);
  else await db.query("insert into records(kind,title,detail) values($1,$2,$3)", [kind, kind==="suggestion" ? "Anonymous" : name, text]);
  redirect("/submit?ok=1");
}
export default async function Submit({ searchParams }:{ searchParams:Promise<{ok?:string}> }) {
  const { ok } = await searchParams;
  return <form action={send} className="form"><h1>Send to the union</h1>{ok && <p role="status">{ok==="wait" ? "Too many messages just now. Please try again in a few minutes." : ok==="1" ? "Received. Thank you." : "Please fill in the text, and your name unless it is a suggestion."}</p>}
    <label>Type<select name="kind"><option value="writing">Writing corner (story, poem, article)</option><option value="suggestion">Suggestion box (anonymous)</option><option value="alumni">Alumni registration</option></select></label>
    <label>Name (not saved for suggestions)<input name="name" /></label><label>Title (for writing)<input name="title" /></label>
    <label>Text, or for alumni: batch, phone and current work<textarea name="text" rows={9} required /></label>
    <input name="website" tabIndex={-1} autoComplete="off" hidden /><button>Send</button></form>;
}
