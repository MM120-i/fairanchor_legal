"use client";

import Image from "next/image";
import { useLanguage } from "./language";

export function WhatsAppQR({ phone }: { phone: string }) {
  const { language } = useLanguage();

  return (
    <Image
      src="/images/whatsapp-qr.svg"
      width={296}
      loading="lazy"
      height={296}
      alt={
        language === "bn"
          ? `ফেয়ারঅ্যাঙ্করের সঙ্গে ${phone} নম্বরে হোয়াটসঅ্যাপ চ্যাট শুরু করার কিউআর কোড`
          : `QR code to start a WhatsApp chat with FairAnchor at ${phone}`
      }
      className="h-auto w-full max-w-74"
    />
  );
}
