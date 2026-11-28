import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BarChart3, CreditCard, LayoutDashboard, LogOut, Package, Settings, ShoppingBag, Sparkles, Users } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";
import type { Business } from "@/lib/data";

const items = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Orders", url: "/orders", icon: ShoppingBag },
  { title: "AI Assistant", url: "/assistant", icon: Sparkles },
  { title: "Products", url: "/products", icon: Package },
  { title: "Customers", url: "/customers", icon: Users },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export function AppSidebar({ business }: { business: Business }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 pt-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          {business.logo_url ? (
            <img src={business.logo_url} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
          ) : (
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-sm font-semibold text-primary-foreground">
              {business.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <div className="truncate text-sm font-semibold text-sidebar-accent-foreground">{business.name}</div>
            <div className="text-xs text-sidebar-foreground/70">OrderFlow AI</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="pt-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {items.map((item) => (
                <SidebarMenuButton key={item.url} asChild isActive={path.startsWith(item.url)} tooltip={item.title} className="h-9">
                  <Link to={item.url}>
                    <item.icon className={item.url === "/assistant" ? "text-violet" : ""} />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={path.startsWith("/billing")} tooltip="Billing">
              <Link to="/billing"><CreditCard /><span>Billing</span></Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} tooltip="Sign out"><LogOut /><span>Sign out</span></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
