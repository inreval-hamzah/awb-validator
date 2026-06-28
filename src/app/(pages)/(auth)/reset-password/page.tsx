import { Suspense } from "react";
import DesktopResetPasswordView from "./_components/desktop";
import MobileResetPasswordView from "./_components/mobile";
import { headers } from "next/headers";

function ResetPasswordViews({ token }: { token: string }) {
  return (
    <>
      <DesktopResetPasswordView token={token} />
      <MobileResetPasswordView token={token} />
    </>
  );
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const token = typeof searchParams.token === "string" ? searchParams.token : "";

  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground font-mono text-xs">
        Loading gateway secure nodes...
      </div>
    }>
      <ResetPasswordViews token={token} />
    </Suspense>
  );
}
