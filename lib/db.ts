import { Pool } from "pg";
const g = globalThis as unknown as { pool?: Pool };
export const db = (g.pool ??= new Pool({ connectionString: process.env.DATABASE_URL }));
export const live = "status='published' and publish_at<=now()";
export type Item = { id:number; type:string; title:string; summary:string; body:string; image_url:string|null; file_url:string|null; event_date:string|null; status:string; publish_at:Date; term:string; lang:string };
export const cols = "id,type,title,summary,body,image_url,file_url,event_date::text,status,publish_at,term,lang";
export const sections: Record<string,string> = { about:"About", leadership:"Leadership", departments:"Departments", activities:"Activities", events:"Events", achievements:"Achievements", news:"News", career:"Careers", gallery:"Gallery", publications:"Publications", downloads:"Downloads", faq:"FAQ", notices:"Notice board", certificates:"Certificates", points:"Point table (title: team, summary: points)", schedule:"Schedule (summary: stage, details: time)", library:"Library", writing:"Writing corner", quiz:"Quiz (details: one option per line, correct one first)" };
