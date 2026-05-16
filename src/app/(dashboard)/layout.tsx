import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { auth } from "@/lib/auth";
import type { UserSummary } from "@/types";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user: UserSummary = {
    id: session.user.id,
    name: session.user.name ?? "Farhaad Khan",
    email: session.user.email ?? "admin@miladbdairy.com",
    role: session.user.role,
    businessName: session.user.businessName,
    businessAddress: session.user.businessAddress,
    businessPhone: session.user.businessPhone,
    businessLogo: session.user.businessLogo,
  };

  return (
    <div className="min-h-screen">
      <Sidebar user={user} />
      <main className="min-h-screen lg:pl-72">
        <div className="mx-auto w-full max-w-[1500px] px-4 pb-10 pt-2 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
