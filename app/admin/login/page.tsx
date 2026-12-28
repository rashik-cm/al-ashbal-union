import { login } from "../actions";
export default async function Login({ searchParams }:{ searchParams:Promise<{error?:string}> }) {
  const { error } = await searchParams;
  return <form action={login} className="form"><h1>Admin sign in</h1>
    {error && <p role="alert">{error==="locked" ? "Too many attempts. Try again in 15 minutes." : "Email or password is incorrect."}</p>}
    <label>Email<input name="email" type="email" required /></label>
    <label>Password<input name="password" type="password" required /></label>
    <button>Sign in</button></form>;
}
