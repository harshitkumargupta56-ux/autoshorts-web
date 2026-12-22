import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionCreator } from "@/lib/session";

async function VerifiedSession({ children }: { children: React.ReactNode }) {
  const creator = await getSessionCreator();
  if (!creator) {
    redirect("/login");
  }
  return <>{children}</>;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-sm text-[#6E6D68]">
          Checking your session...
        </div>
      }
    >
      <VerifiedSession>{children}</VerifiedSession>
    </Suspense>
  );
}
