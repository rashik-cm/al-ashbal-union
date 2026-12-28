import pg from "pg"; import bcrypt from "bcryptjs";
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw, ADMIN_ROLE: role = "super_admin", DATABASE_URL } = process.env;
if (!email || !pw || pw.length < 12) { console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters)."); process.exit(1); }
const db = new pg.Client({ connectionString: DATABASE_URL }); await db.connect();
await db.query("insert into users(email,password_hash,role) values($1,$2,$3)", [email.toLowerCase(), await bcrypt.hash(pw, 12), role]);
await db.end(); console.log("Admin created");
