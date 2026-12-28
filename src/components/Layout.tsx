import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Moon, MoreHorizontal, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { applyTheme, getTheme, initTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const links = [
  { to: "/", label: "Lab", primary: true },
  { to: "/questions", label: "Questions" },
  { to: "/companies", label: "Companies" },
  { to: "/pydrills", label: "Drills" },
  { to: "/articles", label: "Articles" },
];

export function Layout() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const location = useLocation();
  const isLab = location.pathname === "/" || location.pathname === "/lab";

  useEffect(() => {
    initTheme();
    setTheme(getTheme());
  }, []);

  return (
    <div className={isLab ? "flex h-dvh flex-col overflow-hidden bg-background" : "min-h-dvh bg-background"}>
      <header className="sticky top-0 z-40 shrink-0 border-b border-border bg-[var(--bar)]">
        <div
          className={cn(
            "flex min-h-[44px] items-center justify-between gap-3 py-1.5",
            isLab ? "px-3" : "mx-auto max-w-5xl px-4",
          )}
        >
          <NavLink to="/" className="text-[14px] font-semibold tracking-tight text-card-foreground">
            QBank
          </NavLink>
          <nav className="flex flex-wrap items-center gap-1 text-[12px]">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) => {
                  const on = l.to === "/" ? isLab : isActive;
                  return cn(
                    "rounded-[6px] border px-2.5 py-1 transition-colors",
                    l.primary
                      ? "border-transparent bg-primary font-medium text-primary-foreground hover:bg-white"
                      : on
                        ? "border-[var(--accent-border)] bg-accent text-accent-foreground"
                        : "border-transparent text-muted-foreground hover:bg-[var(--surface-hover)] hover:text-card-foreground",
                  );
                }}
              >
                {l.label}
              </NavLink>
            ))}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-0.5 size-7 rounded-[6px] text-muted-foreground hover:bg-[var(--surface-hover)] hover:text-card-foreground"
                  aria-label="More options"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 min-w-[160px] rounded-[14px] border border-border bg-card p-1.5 text-[12px] text-foreground shadow-lg"
                >
                  <DropdownMenu.Item asChild>
                    <Link
                      to="/types"
                      className="flex cursor-pointer items-center rounded-[6px] px-2.5 py-1.5 outline-none hover:bg-[var(--surface-hover)] hover:text-card-foreground"
                    >
                      Question types
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      to="/contribute"
                      className="flex cursor-pointer items-center rounded-[6px] px-2.5 py-1.5 outline-none hover:bg-[var(--surface-hover)] hover:text-card-foreground"
                    >
                      Contribute
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item
                    onSelect={() => {
                      const next = theme === "dark" ? "light" : "dark";
                      applyTheme(next);
                      setTheme(next);
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-1.5 outline-none hover:bg-[var(--surface-hover)] hover:text-card-foreground"
                  >
                    {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
                    {theme === "dark" ? "Light mode" : "Dark mode"}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </nav>
        </div>
      </header>
      <main className={isLab ? "min-h-0 flex-1" : "mx-auto max-w-5xl px-4 py-10"}>
        <Outlet />
      </main>
    </div>
  );
}
