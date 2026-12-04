import type { Metadata } from "next";
import { Geist } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
// Geist (OFL) for the body text; Next downloads it at build time and serves it with the site.
const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
// Zodiak (Fontshare, ITF Free Font License) for the large headlines; globals.css reads it as --font-zodiak.
const zodiak = localFont({
  src: "./fonts/Zodiak-Regular.woff2",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-zodiak",
});
export const metadata: Metadata = {
  title: "ORBIT — Intelligence, in a new form.",
  description:
    "An exploration of modular wearables and personal intelligence. Discover the ORBIT concept.",
};
const SCALE = `(function(){var d=document.documentElement;function fit(){
var f=Math.min(1.3,Math.max(1,Math.min(innerWidth/1440,innerHeight/900)));f=Math.round(f*100)/100;
if(f<=1.01){d.style.zoom="";d.style.removeProperty("--f");d.style.removeProperty("--fv");return;}
d.style.zoom=f;d.style.setProperty("--f",f);
var p=document.createElement("div");p.style.cssText="position:absolute;top:0;left:0;width:0;height:100vh;visibility:hidden";
d.appendChild(p);var h=p.getBoundingClientRect().height;p.remove();
d.style.setProperty("--fv",h>innerHeight*1.02?f:1);}
fit();addEventListener("resize",fit);})();`;

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${zodiak.variable}`} suppressHydrationWarning>
      <head>
        {/* On a window larger than 1440 × 900 the whole site is drawn larger by one factor (zoom on the page), so
            it keeps the proportions it was designed at instead of large type over small controls. Set before the
            first paint. --f is the factor; --fv is what the CSS divides its vw/vh lengths by so they stay one window
            (it is 1 in a browser whose zoom leaves viewport units alone), found by measuring once. */}
        <script dangerouslySetInnerHTML={{ __html: SCALE }} />
      </head>
      {/* Browser extensions add attributes to <body> before React loads; don't flag that as a mismatch. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
