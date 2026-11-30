import { Plus_Jakarta_Sans, Heebo, Karantina } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-heebo",
  display: "swap",
});

const karantina = Karantina({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-karantina",
  display: "swap",
});

export const fontClass = `${jakarta.variable} ${heebo.variable} ${karantina.variable}`;
