// "use client";
import "./globals.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";
import { Inter } from "next/font/google";
import NextTopLoader from "nextjs-toploader";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

export const metadata = {
  title: 'Collaboard',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {

  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <NextTopLoader />
        {children}
      </body>
    </html>
  );
}
