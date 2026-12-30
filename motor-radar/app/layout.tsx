import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "电驱职讯 · 2027 届电机控制算法岗位",
  description: "每日查找并核验 2027 届硕士可投的电机控制算法与应用软件岗位，直达企业官方投递页。",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
};

export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
