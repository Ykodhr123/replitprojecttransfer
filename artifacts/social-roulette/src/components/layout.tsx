import { Link, useLocation } from "wouter";
import { History, LayoutDashboard, Settings, UserCircle, LogOut } from "lucide-react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useClerk } from "@clerk/react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user, isLoading } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      retry: false
    }
  });
  const { signOut } = useClerk();

  const isSetup = location === "/setup";
  if (isSetup) return <main className="min-h-[100dvh] pb-24 md:pb-0">{children}</main>;

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row max-w-5xl mx-auto border-x border-border/40 bg-background relative shadow-2xl">
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t md:sticky md:top-0 md:h-screen md:w-64 md:border-t-0 md:border-r flex md:flex-col justify-between md:justify-start px-6 md:px-0 py-2 md:py-8">
        <div className="hidden md:flex flex-col items-center px-6 mb-12">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-serif text-2xl font-bold italic mb-4 shadow-lg rotate-3">
            S
          </div>
          <h1 className="font-serif text-xl font-bold tracking-tight">Social Roulette</h1>
        </div>

        <div className="flex md:flex-col w-full justify-between md:justify-start md:px-4 md:space-y-2">
          <NavItem href="/home" icon={LayoutDashboard} label="Spin" isActive={location === "/home"} />
          <NavItem href="/history" icon={History} label="History" isActive={location === "/history"} />
          <NavItem href="/stats" icon={UserCircle} label="Stats" isActive={location === "/stats"} />
          <NavItem href="/profile" icon={Settings} label="Profile" isActive={location === "/profile"} />
          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:p-3 rounded-lg md:rounded-xl transition-all duration-200 text-muted-foreground hover:text-destructive md:hover:bg-destructive/5 w-full"
          >
            <LogOut className="w-6 h-6 md:w-5 md:h-5" strokeWidth={2} />
            <span className="text-[10px] md:text-sm">Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="flex-1 pb-20 md:pb-0 min-h-[100dvh]">
        {children}
      </main>
    </div>
  );
}

function NavItem({ href, icon: Icon, label, isActive }: { href: string, icon: any, label: string, isActive: boolean }) {
  return (
    <Link href={href} className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:p-3 rounded-lg md:rounded-xl transition-all duration-200 ${isActive ? "text-primary md:bg-primary/5 md:text-primary font-medium" : "text-muted-foreground hover:text-foreground md:hover:bg-muted/50"}`}>
      <Icon className="w-6 h-6 md:w-5 md:h-5" strokeWidth={isActive ? 2.5 : 2} />
      <span className="text-[10px] md:text-sm">{label}</span>
    </Link>
  );
}
