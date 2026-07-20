import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import RightSidebar from "@/components/layout/RightSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#faf6f0] dark:bg-[#050302]">
      <TopBar />
      <Sidebar />
      <div className="lg:pl-64 pt-14 pb-20 lg:pb-0">
        <div className="flex">
          <main className="flex-1 min-h-screen border-l border-[#e8e0d6] dark:border-[#1a1008]">
            {children}
          </main>
          <RightSidebar />
        </div>
      </div>
    </div>
  );
}
