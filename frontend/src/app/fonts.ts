import { Archivo, JetBrains_Mono } from "next/font/google";

/** Archivo with its width axis: wide for names and headings, normal for text. */
export const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

/** For what reads like code or silkscreen: technologies, dates, readouts. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains",
  display: "swap",
});
