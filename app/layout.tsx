import "./globals.css"
import Footer from "./ui/Footer"
import Navbar from "./ui/Navbar"

import type { Metadata } from "next"
import { Inter } from "next/font/google"

export const metadata: Metadata = {
  title: "uStore",
  description: "uStore - Student storage made simple.",
}

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* flex column that fills the screen */}
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        {/* main content column to grow and scroll */}
        <Navbar />
        <div className="flex-grow flex flex-col">{children}</div>

        {/* footer always after the grow-able area */}
        <Footer />
      </body>
    </html>
  )
}
