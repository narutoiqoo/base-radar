import type { Metadata } from "next";
import { Press_Start_2P, VT323, Space_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BaseLens | Base Mainnet Token Scanner & On-Chain Risk Analytics",
  description:
    "Inspect any Base Chain (Chain ID 8453) ERC-20 token contract for liquidity depth, Uniswap & Aerodrome pools, holder concentration, and bytecode security risks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pressStart.variable} ${vt323.variable} ${spaceMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#4A90E8] text-black font-sans text-lg leading-snug overflow-x-clip">
        <Navbar />
        {/* Drifting pixel clouds over the flat azure sky */}
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          <span className="pixel-cloud" style={{ top: "110px", left: 0, animationDuration: "95s", animationDelay: "-30s" }} />
          <span className="pixel-cloud pixel-cloud--sm" style={{ top: "230px", left: 0, animationDuration: "70s", animationDelay: "-55s" }} />
          <span className="pixel-cloud" style={{ top: "420px", left: 0, animationDuration: "120s", animationDelay: "-80s" }} />
          <span className="pixel-cloud pixel-cloud--sm" style={{ top: "640px", left: 0, animationDuration: "80s", animationDelay: "-12s" }} />
        </div>
        <main className="relative flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
