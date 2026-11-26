"use client";

import QR from "qrcode";
import { useEffect, useState } from "react";

/** Scannable QR code for the booking ID (the same code printed on the PDF ticket). */
export default function QRCode({ text, size = 140 }: { text: string; size?: number }) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    QR.toString(text, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: "#000000", light: "#ffffff" } })
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(null));
    return () => {
      alive = false;
    };
  }, [text]);

  return (
    <div
      className="qr"
      role="img"
      aria-label={`QR code for booking ${text}`}
      style={{ width: size, height: size }}
      // qrcode generates a self-contained SVG string from the booking ID.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
