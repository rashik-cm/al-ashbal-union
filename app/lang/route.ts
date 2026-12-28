import { cookies } from "next/headers"; import { redirect } from "next/navigation";
export async function GET(req:Request) {
  const l = new URL(req.url).searchParams.get("l") ?? "en";
  (await cookies()).set("lang", ["en","ml","ar"].includes(l) ? l : "en", { path:"/", maxAge:31536000, sameSite:"lax" });
  redirect("/");
}
