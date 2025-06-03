import "./globals.css"
import Footer from "./ui/Footer"

import { Metadata } from "next"
import { Inter } from "next/font/google"

// Next object for information in the HTML head
export const metadata: Metadata = {
  title: "uStore",
  description: "uStore - Student storage made simple.",
}

const inter = Inter({ subsets: ["latin"] })

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode
}>) => {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Footer />
      </body>
    </html>
  )
}

export default RootLayout
