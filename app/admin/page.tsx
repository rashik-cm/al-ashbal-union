import { db, cols, sections, Item } from "@/lib/db"; import { allowed, requireUser } from "@/lib/auth";
import { save, remove, logout, message } from "./actions";
export default async function Admin({ searchParams }:{ searchParams:Promise<{edit?:string}> }) {
  const user = await requireUser(); const can = allowed[user.role]; const inbox = ["super_admin","editor"].includes(user.role);
  const items = (await db.query<Item>(`select ${cols} from content where type=any($1) order by id desc limit 200`, [can])).rows;
  const { edit } = await searchParams; const cur = items.find(i => i.id === Number(edit));
  const msgs = inbox ? (await db.query("select * from messages order by is_read, id desc limit 100")).rows : [];
  const logs = user.role==="super_admin" ? (await db.query("select * from audit_logs order by id desc limit 10")).rows : [];
  const ist = cur ? new Date(cur.publish_at.getTime()+19800000).toISOString().slice(0,16) : "";
  return <>
    <h1>Dashboard</h1><p>{user.email} ({user.role.replace("_"," ")})</p>
    {inbox && <p><a href="/admin/settings">Website settings</a></p>}
    {inbox && <p><a href="/admin/registrations">Programme registrations</a></p>}
    {(inbox || user.role==="treasurer") && <p><a href="/admin/records">Members, attendance, accounts, minutes, suggestions, alumni</a></p>}
    <form action={logout}><button>Sign out</button></form>
    <p>{can.map(t => `${sections[t] ?? "Homepage"}: ${items.filter(i=>i.type===t && i.status==="published").length}`).join(", ")}. Unread messages: {msgs.filter(m=>!m.is_read).length}</p>
    {can.length>0 && <form action={save} className="form" key={cur?.id ?? "new"}>
      <h2>{cur ? "Edit entry" : "Add entry"}</h2><input type="hidden" name="id" value={cur?.id ?? ""} />
      <label>Section<select name="type" defaultValue={cur?.type}>{can.map(t=><option key={t} value={t}>{sections[t] ?? "Homepage hero"}</option>)}</select></label>
      <label>Title or member name<input name="title" required defaultValue={cur?.title} /></label>
      <label>Summary or designation<input name="summary" defaultValue={cur?.summary} /></label>
      <label>Details or biography<textarea name="body" rows={8} defaultValue={cur?.body} /></label>
      <label>Upload photo (JPG or PNG, up to 5 MB)<input name="image_file" type="file" accept="image/jpeg,image/png" /></label>
      <label>Or photo link<input name="image_url" defaultValue={cur?.image_url ?? ""} /></label>
      <label>Upload PDF (up to 5 MB)<input name="doc_file" type="file" accept="application/pdf" /></label>
      <label>Or PDF or video link<input name="file_url" defaultValue={cur?.file_url ?? ""} /></label>
      <label>Former committee year (leave blank for current)<input name="term" defaultValue={cur?.term} placeholder="2024-25" /></label>
      <label>Show in language<select name="lang" defaultValue={cur?.lang}><option value="all">All</option><option value="en">English</option><option value="ml">മലയാളം</option><option value="ar">العربية</option></select></label>
      <label>Event date<input name="event_date" type="date" defaultValue={cur?.event_date ?? ""} /></label>
      <label>Publish from (IST, blank for now)<input name="publish_at" type="datetime-local" defaultValue={ist} /></label>
      <label>Status<select name="status" defaultValue={cur?.status}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      <button>Save entry</button>{cur && <a href="/admin">Cancel</a>}
    </form>}
    <h2>Entries</h2>
    {items.map(i => <div className="row" key={i.id}><span>{i.title} ({i.type}, {i.status})</span><a href={`/admin?edit=${i.id}`}>Edit</a>
      <details><summary>Delete</summary><form action={remove}><input type="hidden" name="id" value={i.id}/><button>Confirm delete</button></form></details></div>)}
    {inbox && <><h2>Messages</h2>{msgs.map(m => <form action={message} className="row" key={m.id}><input type="hidden" name="id" value={m.id}/>
      <span>{m.is_read?"":"New: "}{m.name} ({m.email}): {m.message}</span><button name="op" value="read">Mark read</button><button name="op" value="delete">Delete</button></form>)}</>}
    {logs.length>0 && <><h2>Recent activity</h2>{logs.map(l=><p key={l.id}>{l.actor}: {l.action}</p>)}</>}
  </>;
}
