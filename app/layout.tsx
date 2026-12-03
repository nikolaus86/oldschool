import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "КИОСК | Твой личный журнал", description: "Создай свой журнал в стиле нулевых" };
export default function RootLayout({children}: {children: React.ReactNode}) {return <html lang="ru"><body>{children}</body></html>}
