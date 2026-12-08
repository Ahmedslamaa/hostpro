import localFont from "next/font/local";

// Police manuscrite d'accent (Caveat, Google Fonts, licence OFL), hébergée dans
// le projet : le build ne dépend plus d'un téléchargement chez Google.
export const scriptFont = localFont({
  src: "../app/fonts/caveat-latin.woff2",
  weight: "600 700",
  display: "swap",
});
