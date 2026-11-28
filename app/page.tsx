import { Suspense } from "react";
import { DawnDashboard } from "@/components/DawnDashboard";
import { LoginForm } from "@/components/LoginForm";
import { getSessionEmail } from "@/lib/session";

async function Workspace() {
  const email = await getSessionEmail();
  return email ? <DawnDashboard email={email} /> : <LoginForm />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm">Loading Task Helper…</p>}>
      <Workspace />
    </Suspense>
  );
}
