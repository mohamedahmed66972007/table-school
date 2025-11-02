export interface PDFCustomizationOptions {
  themeColor: [number, number, number];
  headerFont: string;
  contentFont: string;
  useCustomFont: boolean;
  customFontData?: string;
}

export const DEFAULT_PDF_OPTIONS: PDFCustomizationOptions = {
  themeColor: [66, 139, 202],
  headerFont: "Vazirmatn",
  contentFont: "Vazirmatn",
  useCustomFont: false,
};

export const AVAILABLE_ARABIC_FONTS = [
  { value: "Vazirmatn", label: "Vazirmatn", url: "https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/ttf/Vazirmatn-Regular.ttf" },
  { value: "Cairo", label: "Cairo", url: "https://cdn.jsdelivr.net/gh/Eng-Fouad/cairo@2.1.1/fonts/ttf/Cairo-Regular.ttf" },
  { value: "Amiri", label: "Amiri", url: "https://cdn.jsdelivr.net/gh/alif-type/amiri@0.113/Amiri-Regular.ttf" },
  { value: "Tajawal", label: "Tajawal", url: "https://cdn.jsdelivr.net/gh/Gue3bara/Tajawal@v0.883/fonts/ttf/Tajawal-Regular.ttf" },
] as const;
