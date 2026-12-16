"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Compass, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Scanner", icon: Search },
  { href: "/discover", label: "Discover", icon: Compass },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-black dotted-navy">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center border-[3px] border-black bg-[#0000FF] text-[#FFD500] shadow-[inset_0_0_0_2px_#fff,4px_4px_0_#000]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="pixel-label text-sm text-white leading-none">
                BaseLens
              </span>
              <span className="text-sm uppercase tracking-[0.25em] text-[#FFD500] mt-1">
                Token Intelligence
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/token")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "pixel-btn flex items-center gap-2 px-4 py-2 text-base",
                    isActive
                      ? "bg-[#0000FF] text-white"
                      : "bg-white text-black hover:bg-[#FFD500]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Network Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border-[3px] border-black bg-white px-3 py-1 text-base text-black shadow-[4px_4px_0_#000]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full bg-[#0000FF] opacity-75" />
              <span className="relative inline-flex h-2 w-2 bg-[#0000FF]" />
            </span>
            <span>Base Mainnet</span>
            <span className="hidden sm:inline font-bold">• 8453</span>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="flex md:hidden border-t-[3px] border-black px-4 py-2 gap-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/token")
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "pixel-btn flex-1 flex items-center justify-center gap-1.5 py-1.5 text-base",
                isActive
                  ? "bg-[#0000FF] text-white"
                  : "bg-white text-black"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
