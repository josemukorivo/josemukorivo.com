import { Schibsted_Grotesk } from "next/font/google";
import { SiteDock } from "./_components/site-dock";
import { RevealObserver } from "./reveal-observer";
import "./globals.css";
import { LOCALE_DETAILS } from "../lib/i18n-config";
import { getMessages, getRequestLocale } from "../lib/i18n-server";

const SHOW_SITE_NAVIGATION = false;
import {
  SITE_DESCRIPTION,
  SITE_EMAIL,
  SITE_HANDLE,
  SITE_KEYWORDS,
  SITE_LOCALE,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL
} from "../lib/site";

const text = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap"
});

const textItalic = Schibsted_Grotesk({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-schibsted-italic",
  display: "swap",
  preload: false
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Joseph Mukorivo"
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  classification:
    "Personal portfolio, AI product engineering, and software engineering writing",
  keywords: SITE_KEYWORDS,
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        {
          url: "/feed.xml",
          title: `${SITE_NAME} — Writing`
        }
      ]
    }
  },
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        type: "image/x-icon"
      },
      {
        url: "/favicon-16x16.png",
        type: "image/png",
        sizes: "16x16"
      },
      {
        url: "/favicon-32x32.png",
        type: "image/png",
        sizes: "32x32"
      }
    ],
    apple: "/apple-touch-icon.png"
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: SITE_LOCALE
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: SITE_HANDLE
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  other: {
    "profile:first_name": "Joseph",
    "profile:last_name": "Mukorivo",
    "profile:username": "josemukorivo",
    "contact:email": SITE_EMAIL
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION
  }
};

export const viewport = {
  colorScheme: "only light",
  themeColor: "#f6f6f6"
};

export default async function RootLayout({ children }) {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);

  return (
    <html
      lang={LOCALE_DETAILS[locale].htmlLang}
      className={`${text.variable} ${textItalic.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="min-w-80 bg-canvas font-body text-[15px] leading-[1.65] text-ink">
        <RevealObserver />
        {children}
        <SiteDock
          invitationMessages={messages.assistantInvitation}
          locale={locale}
          messages={messages.navigation}
          showNavigation={SHOW_SITE_NAVIGATION}
        />
      </body>
    </html>
  );
}
