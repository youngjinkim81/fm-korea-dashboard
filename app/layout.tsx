import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FM Korea 댓글 분석 대시보드",
  description: "한국 독립 AI 파운데이션 모델에 대한 여론 분석",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
