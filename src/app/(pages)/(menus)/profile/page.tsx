import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { ProfileNodePayload } from "./_types";
import { PROFILE_TEXTS } from "./_constants";
import DesktopProfileView from "./_components/desktop";
import MobileProfileView from "./_components/mobile";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

async function getProfileNodeData(): Promise<ProfileNodePayload> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("inreval_access_token")?.value;

  if (!accessToken) redirect("/login");

  try {
    const { payload } = await jwtVerify(accessToken, JWT_SECRET);
    const userId = payload.userId as string;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { warehouse: true },
    });

    if (!user) redirect("/login");

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      warehouse: user.warehouse ? {
        code: user.warehouse.code,
        name: user.warehouse.name,
        timezone: user.warehouse.timezone || "Asia/Jakarta",
      } : null,
    };
  } catch {
    redirect("/login");
  }
}

export const metadata = {
  title: "Operator Security Node Profile",
  description: "Secure cryptographic terminal profile management grid for Inreval.",
};

export default async function ProfilePage() {
  const nodeData = await getProfileNodeData();

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-2xl font-black tracking-tight text-foreground">{PROFILE_TEXTS.title}</h1>
        <p className="text-xs text-muted-foreground mt-1">{PROFILE_TEXTS.subtitle}</p>
      </div>

      <Suspense fallback={
        <div className="h-40 flex items-center justify-center text-xs font-mono text-muted-foreground">
          Calibrating node telemetry telemetry data...
        </div>
      }>
        <DesktopProfileView data={nodeData} />
        <MobileProfileView data={nodeData} />
      </Suspense>
    </div>
  );
}
