import { BookOpen, Calculator, FileText, Search } from "lucide-react";
import type { NavTab } from "@/types/clinical";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; icon: typeof BookOpen }[] = [
  { id: "inicio", label: "Início", icon: BookOpen },
  { id: "buscar", label: "Buscar", icon: Search },
  { id: "modelos", label: "Modelos", icon: FileText },
  { id: "calculadoras", label: "Calculadoras", icon: Calculator },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/85"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4 px-1 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active && "bg-accent text-primary",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
