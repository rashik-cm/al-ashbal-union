import { db, live } from "@/lib/db";
export default async function Points() {
  const rows = (await db.query(`select id,title,summary from content where type='points' and ${live}`)).rows.sort((a,b)=>(Number(b.summary)||0)-(Number(a.summary)||0));
  return <><meta httpEquiv="refresh" content="30" /><h1>Point table</h1>
    <table className="points"><thead><tr><th>Rank</th><th>Team</th><th>Points</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.id}><td>{i+1}</td><td>{r.title}</td><td>{r.summary}</td></tr>)}</tbody></table>
    {!rows.length && <p>Points will appear once published.</p>}</>;
}
