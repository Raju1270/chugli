import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "./Sidebar";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";
import { useIsMobile } from "@/hooks/use-mobile";

export default function MainLayout() {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <AppSidebar />
      <SidebarInset>
        <main className="pb-20 md:pb-0">
          <Outlet />
        </main>
      </SidebarInset>
      {isMobile && <MobileBottomNav />}
    </SidebarProvider>
  );
}
