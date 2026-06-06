import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { GameProvider } from "@/context/GameContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sân Trường Nghi Thức Đội - Game Luyện Kỹ Năng Đội Viên Nhí",
  description: "Mini-game giáo dục, luyện tập kỹ năng nghi thức Đội Thiếu niên Tiền phong Hồ Chí Minh dành cho học sinh lớp 3–6. Học thắt khăn quàng, tư thế chào Đội, trống Đội, đội hình đội ngũ, khẩu lệnh chỉ huy và Semaphore.",
  keywords: "Nghi thức Đội, Thắt khăn quàng đỏ, Trống Đội, Đội hình đội ngũ, Semaphore, Thiếu nhi Việt Nam, Bến Lức",
  authors: [{ name: "Liên đội trường" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GameProvider>
          {children}
        </GameProvider>
      </body>
    </html>
  );
}
