import { cn } from "@/lib/utils";
import React from "react";

export default function ShimmerButton({
    children,
    className,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            className={cn(
                "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full border border-slate-800 bg-slate-950 px-8 py-2 font-medium text-slate-300 transition-all hover:text-white focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50",
                className
            )}
            {...props}
        >
            <div className="absolute inset-0 -z-10 animate-shimmer bg-[linear-gradient(110deg,#000103,45%,#1e2631,55%,#000103)] bg-[length:200%_100%]" />
            <span className="relative z-10">{children}</span>
        </button>
    )
}
