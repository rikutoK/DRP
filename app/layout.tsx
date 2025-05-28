import "./globals.css"

import { Metadata } from "next"
import { Inter } from "next/font/google"

// Next object for information in the HTML head
export const metadata: Metadata = {
  title: "ImPaaS Template App",
  description: "A template app to be deployed on ImPaaS with databases and volumes",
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
      </body>
    </html>
  )
}

export default RootLayout
