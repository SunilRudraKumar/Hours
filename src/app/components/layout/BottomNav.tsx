"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Calendar, BarChart2, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
    { href: "/", label: "Today", icon: Clock },
    { href: "/history", label: "History", icon: Calendar },
    { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 border-t border-border bg-background/80 px-4 pb-safe backdrop-blur-lg">
            <div className="mx-auto flex h-16 max-w-md items-center justify-around">
                {items.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-1 transition-colors",
                                isActive
                                    ? "text-primary"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Icon className={cn("h-6 w-6 transition-transform", isActive && "scale-110")} />
                            <span className="text-[10px] font-medium">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
