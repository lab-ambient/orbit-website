import type { Metadata } from "next";
import "@fontsource/manrope/300.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "./globals.css";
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
    <html lang="en" suppressHydrationWarning>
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
