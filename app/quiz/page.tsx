import { db, live } from "@/lib/db";
export default async function Quiz({ searchParams }:{ searchParams:Promise<Record<string,string>> }) {
  const sp = await searchParams;
  const rows = (await db.query(`select id,title,body from content where type='quiz' and ${live} order by id`)).rows
    .map(r=>{ const o = String(r.body).split("\n").map(x=>x.trim()).filter(Boolean); return { id:r.id, q:r.title, right:o[0], options:[...o].sort() }; });
  const done = Object.keys(sp).length>0;
  return <form className="form"><h1>Quiz</h1>{done && <p role="status">Score: {rows.filter(r=>sp["q"+r.id]===r.right).length} / {rows.length}</p>}
    {rows.map(r=><fieldset key={r.id}><legend>{r.q}</legend>{r.options.map(o=><p key={o}><input type="radio" name={"q"+r.id} value={o} defaultChecked={sp["q"+r.id]===o} style={{width:"auto"}} required /> {o}</p>)}</fieldset>)}
    {rows.length ? <button>Check answers</button> : <p>No quiz is open now.</p>}</form>;
}
