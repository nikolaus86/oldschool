import type { Metadata } from "next";
import { Unbounded, Manrope, Caveat } from "next/font/google";
import "./globals.css";

// Дисплейный шрифт (заголовки, меню, кнопки, карточки, бейджи) — Unbounded, как в макете
const display = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-display",
});

// Основной текст — Manrope
const bodyFont = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-body",
});

// Рукописный (подписи) — Caveat
const hand = Caveat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "КИОСК | Твой личный журнал",
  description: "Создай свой журнал в стиле нулевых",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${display.variable} ${bodyFont.variable} ${hand.variable}`}>
      <body className="text-white antialiased min-h-screen selection:bg-pink-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}