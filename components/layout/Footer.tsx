import Link from "next/link";
import { Cuboid } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200/60 dark:border-zinc-900 relative">
      <div className="container mx-auto px-4 sm:px-8">
        {/* Top row */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="relative">
                <Cuboid className="h-6 w-6 text-orange-600 dark:text-orange-500" />
              </div>
              <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                VizuRoom
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
              A furniture room design &amp; visualisation system built with
              modern web technologies. Developed as part of the PUSL3122 – HCI,
              Computer Graphics &amp; Visualisation module.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 uppercase tracking-wider">
              Product
            </h4>
            <ul className="space-y-3">
              {[
                { label: "Features", href: "/#features" },
                { label: "How it Works", href: "/#how-it-works" },
                { label: "Benefits", href: "/#benefits" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Roles */}
          <div>
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 uppercase tracking-wider">
              Access
            </h4>
            <ul className="space-y-3">
              {[
                { label: "Designer Login", href: "/login" },
                { label: "Register", href: "/register" },
                { label: "About", href: "/about" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="py-6 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            © {new Date().getFullYear()} PUSL3122 Group 38 — HCI, Computer
            Graphics &amp; Visualisation. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="#"
              className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Terms
            </Link>
            <Link
              href="#"
              className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="#"
              className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
