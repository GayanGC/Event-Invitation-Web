import QRCode from "qrcode";

/**
 * Generates a base64 PNG data URL for a guest's check-in QR code.
 */
export async function generateQRCodeDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}

/**
 * Generates a PNG Buffer for embedding as an email attachment if needed.
 */
export async function generateQRCodeBuffer(payload: string): Promise<Buffer> {
  return QRCode.toBuffer(payload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
  });
}
