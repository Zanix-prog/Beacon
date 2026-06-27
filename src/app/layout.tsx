import type { Metadata } from "next"
import { Inter, Inter_Tight } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"
import { SiteHeader } from "@/components/layout/site-header"
import { ConditionalFooter } from "@/components/layout/site-footer"
import { AnalyticsTracker } from "@/components/analytics-tracker"
import { ShaderBackground } from "@/components/ui/shader-background"
import { LenisProvider } from "@/components/animations/lenis-provider"
import { PageTransition } from "@/components/animations/page-transition"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
})

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://beaconcareer.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "BeaconCareer - AI Career Roadmap & Education Planning System",
    template: "%s | BeaconCareer",
  },
  description:
    "AI-powered career planning platform that generates personalized roadmaps based on education stage, interests, and skills for students and professionals.",
  keywords: [
    "career roadmap generator",
    "AI career guidance platform",
    "student career planning tool",
    "education roadmap system",
    "BTech roadmap",
    "skill development planner",
    "career simulator AI",
    "academic planning tool",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/beacon-logo.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "BeaconCareer - AI Career Roadmap & Education Planning System",
    description:
      "AI-powered career planning platform that generates personalized roadmaps based on education stage, interests, and skills for students and professionals.",
    url: BASE_URL,
    siteName: "BeaconCareer",
    type: "website",
    locale: "en_US",
    images: [
      { url: "/beacon-logo.png", width: 512, height: 512, alt: "BeaconCareer" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BeaconCareer - AI Career Roadmap & Education Planning System",
    description:
      "AI-powered career planning platform that generates personalized roadmaps based on education stage, interests, and skills for students and professionals.",
    images: ["/beacon-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: BASE_URL,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interTight.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){'use strict';function probe(){try{localStorage.getItem('__p');return!0}catch(e){}try{sessionStorage.getItem('__p');return!0}catch(e){}return!1}if(probe())return;var mem={};var ss={get length(){return Object.keys(mem).length},clear:function(){mem={}},key:function(i){var k=Object.keys(mem);return k[i]||null},getItem:function(k){return mem.hasOwnProperty(k)?mem[k]:null},setItem:function(k,v){mem[k]=String(v)},removeItem:function(k){delete mem[k]}};function safe(){try{Object.defineProperty(window,'localStorage',{configurable:!0,enumerable:!0,writable:!0,value:ss})}catch(e){}try{var ok=!1;try{var t=typeof window.localStorage;ok=t!=='undefined'&&window.localStorage===ss}catch(e){}if(!ok){try{Object.defineProperty(window,'localStorage',{configurable:!0,enumerable:!0,get:function(){return ss},set:function(v){ss=v}})}catch(e){}}try{var t=typeof window.localStorage;ok=t!=='undefined'&&window.localStorage===ss}catch(e){}if(!ok){try{window.__defineGetter__('localStorage',function(){return ss})}catch(e){}}try{var t=typeof window.localStorage;ok=t!=='undefined'&&window.localStorage===ss}catch(e){}if(!ok){try{var p=Object.getPrototypeOf(window);Object.defineProperty(p,'localStorage',{configurable:!0,enumerable:!0,get:function(){return ss},set:function(v){ss=v}})}catch(e){}}try{var t=typeof window.localStorage;ok=t!=='undefined'&&window.localStorage===ss}catch(e){}if(!ok){try{Object.defineProperty(Window.prototype,'localStorage',{configurable:!0,enumerable:!0,get:function(){return ss},set:function(v){ss=v}})}catch(e){}}try{var t=typeof window.localStorage;ok=t!=='undefined'&&window.localStorage===ss}catch(e){}if(!ok){try{window.localStorage=ss}catch(e){}}}catch(e){}try{safe()}catch(e){}}try{if(window.Storage&&window.Storage.prototype){var ms=['getItem','setItem','removeItem','clear','key'];ms.forEach(function(m){var o=window.Storage.prototype[m];window.Storage.prototype[m]=function(){try{return o.apply(this,arguments)}catch(e){return null}}})}}catch(e){}window.addEventListener('unhandledrejection',function(e){try{if(e.reason&&e.reason.message&&(e.reason.message.toLowerCase().indexOf('storage')>-1||e.reason.message.indexOf('denied')>-1||e.reason.message.indexOf('access')>-1))e.preventDefault()}catch(ex){}});window.addEventListener('error',function(e){try{if(e.message&&(e.message.toLowerCase().indexOf('storage')>-1||e.message.indexOf('denied')>-1))e.preventDefault()}catch(ex){}})})()`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "BeaconCareer",
              url: BASE_URL,
              applicationCategory: "EducationalApplication",
              operatingSystem: "Web",
              description:
                "AI-powered career roadmap and education planning platform for students and professionals",
              offers: {
                "@type": "Offer",
                price: "0",
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <ShaderBackground fixed veilClassName="bg-[#0B1120]/60 dark:bg-[#0B1120]/70" />
        <LenisProvider>
          <Providers>
            <SiteHeader />
            <main className="flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <ConditionalFooter />
          </Providers>
        </LenisProvider>
        <AnalyticsTracker />
      </body>
    </html>
  )
}
