import { cn } from "@/lib/utils";
import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
    size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                    {
                        "bg-primary text-primary-foreground shadow hover:bg-primary/90":
                            variant === "primary",
                        "bg-muted text-muted-foreground hover:bg-muted/80":
                            variant === "secondary",
                        "border border-input bg-transparent shadow-sm hover:bg-muted hover:text-muted-foreground":
                            variant === "outline",
                        "hover:bg-muted hover:text-muted-foreground": variant === "ghost",
                        "bg-red-500 text-white shadow-sm hover:bg-red-600":
                            variant === "destructive",
                        "h-9 px-4 py-2 text-sm": size === "sm",
                        "h-12 px-8 py-3 text-base": size === "md",
                        "h-14 px-8 text-lg": size === "lg",
                        "h-12 w-12": size === "icon",
                    },
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";
