import "./globals.css";
import type { Metadata } from "next";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "ETHOS INSURANCE Cooperative Investment", template: "%s | ETHOS INSURANCE Cooperative Investment" },
  description: "ETHOS INSURANCE Cooperative Investment: mutual protection and disciplined investment, owned by its members.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="page">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
