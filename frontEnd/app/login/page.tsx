import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell grid place-items-center bg-panel px-5 py-10">
        <form className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-soft">
          <h1 className="text-2xl font-bold text-brand-600">Login</h1>
          <p className="mt-2 text-sm text-muted">Access your venue partner dashboard.</p>
          <label className="mt-6 block">
            <span className="label">Email</span>
            <input className="field" type="email" placeholder="owner@example.com" />
          </label>
          <label className="mt-4 block">
            <span className="label">Password</span>
            <input className="field" type="password" placeholder="Enter password" />
          </label>
          <Button className="mt-6 w-full" type="submit">Login</Button>
        </form>
      </main>
    </>
  );
}
