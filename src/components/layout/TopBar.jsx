import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function TopBar({ user }) {
  return (
    <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-xl border-b border-border/60 px-6 md:px-10 py-3.5 flex items-center gap-4">
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search courses, lessons..."
            className="pl-10 h-10 bg-card border-border/60 shadow-none focus-visible:bg-card"
          />
        </div>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button className="relative p-2.5 rounded-full hover:bg-muted transition-colors">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background"></span>
        </button>
        <div className="flex items-center gap-2.5 pl-2">
          <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary font-poppins font-bold text-sm">
            {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="hidden md:block">
            <p className="font-semibold text-sm text-foreground leading-none">{user?.full_name || "User"}</p>
            <p className="text-xs text-muted-foreground capitalize mt-1">{user?.role || "student"}</p>
          </div>
        </div>
      </div>
    </header>
  );
}