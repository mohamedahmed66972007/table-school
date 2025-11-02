import { jsPDF } from "jspdf";
import { AVAILABLE_ARABIC_FONTS } from "@/types/pdfCustomization";

export async function loadArabicFont(
  doc: jsPDF,
  fontName: string = "Vazirmatn",
  customFontData?: string
): Promise<void> {
  try {
    if (customFontData) {
      // Use custom font
      doc.addFileToVFS("CustomFont.ttf", customFontData);
      doc.addFont("CustomFont.ttf", fontName, "normal");
      doc.setFont(fontName);
      return;
    }

    // Find font URL from available fonts
    const fontConfig = AVAILABLE_ARABIC_FONTS.find((f) => f.value === fontName);
    if (!fontConfig) {
      throw new Error(`Font ${fontName} not found`);
    }

    const response = await fetch(fontConfig.url);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Convert to base64
    let binary = "";
    uint8Array.forEach((byte) => (binary += String.fromCharCode(byte)));
    const base64Font = btoa(binary);

    // Add font to jsPDF VFS
    const fontFileName = `${fontName}-Regular.ttf`;
    doc.addFileToVFS(fontFileName, base64Font);
    doc.addFont(fontFileName, fontName, "normal");
    doc.setFont(fontName);
  } catch (error) {
    console.error("Failed to load Arabic font:", error);
    // Fallback to helvetica if font loading fails
    doc.setFont("helvetica");
  }
}
