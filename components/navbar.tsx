"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navLinks = [
        { name: "Explore", href: "#" },
        { name: "Dashboard", href: "#" },
        { name: "My Designs", href: "#" },
        { name: "Learn", href: "#" },
    ];

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out",
                isScrolled
                    ? "bg-white/80 backdrop-blur-md shadow-sm py-2 supports-[backdrop-filter]:bg-white/60"
                    : "bg-transparent py-6"
            )}
        >
            <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <span className={cn("text-2xl font-bold tracking-tight", isScrolled ? "text-black" : "text-white")}>
                       Room Designer
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-[#FF8C00]",
                                isScrolled ? "text-neutral-600" : "text-white/90"
                            )}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Right Actions */}
                <div className="hidden md:flex items-center gap-4">
                    <Link href="/login" className={cn("text-sm font-medium hover:text-[#FF8C00]", isScrolled ? "text-neutral-600" : "text-white")}>
                        Sign In
                    </Link>
                    <Link
                        href="/dashboard"
                        className="px-6 py-2.5 rounded-full bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors"
                    >
                        START DESIGNING
                    </Link>
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? (
                        <X className={cn("w-6 h-6", isScrolled ? "text-black" : "text-white")} />
                    ) : (
                        <Menu className={cn("w-6 h-6", isScrolled ? "text-black" : "text-white")} />
                    )}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-100 p-4 shadow-lg md:hidden flex flex-col gap-4">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-sm font-medium text-neutral-600 hover:text-[#FF8C00]"
                        >
                            {link.name}
                        </Link>
                    ))}
                    <hr />
                    <Link href="/login" className="text-sm font-medium text-neutral-600">Sign In</Link>
                    <Link
                        href="/dashboard"
                        className="px-6 py-3 rounded-full bg-[#FF8C00] text-white text-sm font-bold text-center"
                    >
                        START DESIGNING
                    </Link>
                </div>
            )}
        </nav>
    );
}
