import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Navbar    from "@/components/layout/Navbar";
import Footer    from "@/components/layout/Footer";
import Providers from "@/components/layout/Providers";

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  display:  "swap",
});

const poppins = Poppins({
  subsets:  ["latin"],
  weight:   ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display:  "swap",
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default:  "PAWPURE — Premium Dog Accessories",
    template: "%s | PAWPURE",
  },
  description:
    "Thoughtfully designed collars, harnesses, beds & more for dogs who deserve the best.",
  keywords: ["dog accessories", "premium pet products", "dog collar", "dog harness", "PAWPURE"],
  authors:  [{ name: "PAWPURE" }],
  creator:  "PAWPURE",
  openGraph: {
    type:        "website",
    locale:      "en_IN",
    url:         process.env.NEXT_PUBLIC_SITE_URL,
    siteName:    "PAWPURE",
    title:       "PAWPURE — Premium Dog Accessories",
    description: "Thoughtfully designed collars, harnesses, beds & more.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "PAWPURE" }],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "PAWPURE — Premium Dog Accessories",
    description: "Thoughtfully designed accessories for dogs who deserve the best.",
    images:      ["/og-image.jpg"],
  },
  robots: {
    index:  true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-sans antialiased bg-white text-brand-primary">
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
