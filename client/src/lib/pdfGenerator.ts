import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Teacher, ScheduleSlot } from "@shared/schema";
import type { ScheduleSlotData } from "@/types/schedule";
import type { ClassScheduleSlot } from "@/components/ClassScheduleTable";
import { DAYS, PERIODS } from "@shared/schema";
import { loadArabicFont } from "./arabicFont";
import type { PDFCustomizationOptions } from "@/types/pdfCustomization";
import { DEFAULT_PDF_OPTIONS } from "@/types/pdfCustomization";

// Calculate academic year based on current date
// If month >= July: current year - next year
// If month < July: previous year - current year
function getAcademicYear(): string {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // getMonth() returns 0-11

  if (currentMonth >= 7) {
    return `${currentYear}-${currentYear + 1}`;
  } else {
    return `${currentYear - 1}-${currentYear}`;
  }
}

export async function exportTeacherSchedulePDF(
  teacher: Teacher,
  slots: ScheduleSlotData[],
  customOptions?: PDFCustomizationOptions
) {
  const options = { ...DEFAULT_PDF_OPTIONS, ...customOptions };
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(
    doc,
    options.useCustomFont ? "CustomFont" : options.headerFont,
    options.customFontData
  );

  const pageWidth = doc.internal.pageSize.getWidth();

  // Title - RTL aligned
  doc.setFontSize(18);
  doc.text(`جدول حصص المعلم: ${teacher.name}`, pageWidth - 15, 15, {
    align: "right",
  });

  doc.setFontSize(12);
  doc.text(`المادة: ${teacher.subject}`, pageWidth - 15, 25, {
    align: "right",
  });

  // Create schedule table
  const headers = [...[...PERIODS].reverse().map((p) => `الحصة ${p}`), "اليوم"];
  const body = DAYS.map((day) => {
    const row: string[] = [];
    // Reverse order for RTL
    [...PERIODS].reverse().forEach((period) => {
      const slot = slots.find((s) => s.day === day && s.period === period);
      row.push(slot ? `${slot.grade}/${slot.section}` : "-");
    });
    row.push(day);
    return row;
  });

  autoTable(doc, {
    head: [headers],
    body: body,
    startY: 35,
    styles: {
      font: options.useCustomFont ? "CustomFont" : options.contentFont,
      fontSize: 9,
      halign: "center",
      valign: "middle",
      cellPadding: 5,
    },
    headStyles: {
      fillColor: options.themeColor,
      textColor: 255,
      fontStyle: "normal",
      fontSize: 11,
    },
    columnStyles: {
      [PERIODS.length]: { halign: "right", fontStyle: "normal", fontSize: 11 },
    },
    margin: { left: 40, right: 40 },
  });

  // Add footer - RTL aligned
  const academicYear = getAcademicYear();
  doc.setFontSize(9);
  doc.text(
    `العام الدراسي ${academicYear} - عدد الحصص: ${slots.length}`,
    pageWidth - 15,
    doc.internal.pageSize.getHeight() - 10,
    { align: "right" }
  );

  doc.save(`جدول_${teacher.name}.pdf`);
}

export async function exportClassSchedulePDF(
  grade: number,
  section: number,
  slots: ClassScheduleSlot[],
  showTeacherNames: boolean,
  customOptions?: PDFCustomizationOptions
) {
  const options = { ...DEFAULT_PDF_OPTIONS, ...customOptions };
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(
    doc,
    options.useCustomFont ? "CustomFont" : options.headerFont,
    options.customFontData
  );

  const pageWidth = doc.internal.pageSize.getWidth();

  // Title - RTL aligned
  doc.setFontSize(18);
  doc.text(
    `جدول حصص الصف ${grade}/${section}`,
    pageWidth - 15,
    15,
    { align: "right" }
  );

  const academicYear = getAcademicYear();
  doc.setFontSize(12);
  doc.text(
    `العام الدراسي ${academicYear}`,
    pageWidth - 15,
    25,
    { align: "right" }
  );

  // Create schedule table - RTL order
  const headers = [...PERIODS.map((p) => `الحصة ${p}`).reverse(), "اليوم"];
  const body = DAYS.map((day) => {
    const row: string[] = [];
    // Reverse order for RTL
    PERIODS.slice().reverse().forEach((period) => {
      const slot = slots.find((s) => s.day === day && s.period === period);
      if (slot) {
        const cellContent = showTeacherNames
          ? `${slot.subject}\n${slot.teacherName}`
          : slot.subject;
        row.push(cellContent);
      } else {
        row.push("-");
      }
    });
    row.push(day);
    return row;
  });

  autoTable(doc, {
    head: [headers],
    body: body,
    startY: 35,
    styles: {
      font: options.useCustomFont ? "CustomFont" : options.contentFont,
      fontSize: 9,
      halign: "center",
      valign: "middle",
      cellPadding: 5,
    },
    headStyles: {
      fillColor: options.themeColor,
      textColor: 255,
      fontStyle: "normal",
      fontSize: 11,
    },
    columnStyles: {
      [PERIODS.length]: { halign: "right", fontStyle: "normal", fontSize: 11 },
    },
    margin: { left: 40, right: 40 },
  });

  doc.save(`جدول_صف_${grade}_${section}.pdf`);
}

export async function exportAllTeachersPDF(
  teachers: Teacher[],
  allSlots: ScheduleSlot[],
  customOptions?: PDFCustomizationOptions
) {
  const options = { ...DEFAULT_PDF_OPTIONS, ...customOptions };
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(
    doc,
    options.useCustomFont ? "CustomFont" : options.headerFont,
    options.customFontData
  );

  const pageWidth = doc.internal.pageSize.getWidth();
  let isFirstPage = true;

  teachers.forEach((teacher) => {
    if (!isFirstPage) {
      doc.addPage();
    }
    isFirstPage = false;

    // Get teacher's slots
    const teacherSlots: ScheduleSlotData[] = allSlots
      .filter((slot) => slot.teacherId === teacher.id)
      .map((slot) => ({
        day: slot.day,
        period: slot.period,
        grade: slot.grade,
        section: slot.section,
      }));

    // Title - RTL aligned
    doc.setFontSize(16);
    doc.text(
      `جدول حصص: ${teacher.name}`,
      pageWidth - 15,
      15,
      { align: "right" }
    );

    doc.setFontSize(11);
    doc.text(
      `المادة: ${teacher.subject}`,
      pageWidth - 15,
      23,
      { align: "right" }
    );

    // Create schedule table - RTL order
    const headers = [...PERIODS.map((p) => `الحصة ${p}`).reverse(), "اليوم"];
    const body = DAYS.map((day) => {
      const row: string[] = [];
      PERIODS.slice().reverse().forEach((period) => {
        const slot = teacherSlots.find(
          (s) => s.day === day && s.period === period
        );
        row.push(slot ? `${slot.grade}/${slot.section}` : "-");
      });
      row.push(day);
      return row;
    });

    autoTable(doc, {
      head: [headers],
      body: body,
      startY: 30,
      styles: {
        font: options.useCustomFont ? "CustomFont" : options.contentFont,
        fontSize: 8,
        halign: "center",
        valign: "middle",
        cellPadding: 4,
      },
      headStyles: {
        fillColor: options.themeColor,
        textColor: 255,
        fontStyle: "normal",
        fontSize: 10,
      },
      columnStyles: {
        [PERIODS.length]: { halign: "right", fontStyle: "normal", fontSize: 10 },
      },
      margin: { left: 30, right: 30 },
    });

    // Add footer - RTL aligned
    doc.setFontSize(8);
    doc.text(
      `عدد الحصص: ${teacherSlots.length}`,
      pageWidth - 15,
      doc.internal.pageSize.getHeight() - 10,
      { align: "right" }
    );
  });

  doc.save("جداول_جميع_المعلمين.pdf");
}

export async function exportAllClassesPDF(
  allSlots: ScheduleSlot[],
  allTeachers: Teacher[],
  showTeacherNames: boolean,
  customOptions?: PDFCustomizationOptions
) {
  const options = { ...DEFAULT_PDF_OPTIONS, ...customOptions };
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(
    doc,
    options.useCustomFont ? "CustomFont" : options.headerFont,
    options.customFontData
  );

  const pageWidth = doc.internal.pageSize.getWidth();
  const teacherMap = new Map(allTeachers.map((t) => [t.id, t]));
  let isFirstPage = true;

  // Generate for grades 10-12, sections 1-8
  for (let grade = 10; grade <= 12; grade++) {
    for (let section = 1; section <= 8; section++) {
      if (!isFirstPage) {
        doc.addPage();
      }
      isFirstPage = false;

      // Get class slots
      const classSlots = allSlots.filter(
        (slot) => slot.grade === grade && slot.section === section
      );

      const schedule: ClassScheduleSlot[] = classSlots.map((slot) => {
        const teacher = teacherMap.get(slot.teacherId);
        return {
          day: slot.day,
          period: slot.period,
          subject: (teacher?.subject || "عربي") as any,
          teacherName: teacher?.name || "Unknown",
        };
      });

      // Title - RTL aligned
      doc.setFontSize(16);
      doc.text(
        `جدول حصص الصف ${grade}/${section}`,
        pageWidth - 15,
        15,
        { align: "right" }
      );

      const academicYear = getAcademicYear();
      doc.setFontSize(10);
      doc.text(
        `العام الدراسي ${academicYear}`,
        pageWidth - 15,
        23,
        { align: "right" }
      );

      // Create schedule table - RTL order
      const headers = [...PERIODS.map((p) => `الحصة ${p}`).reverse(), "اليوم"];
      const body = DAYS.map((day) => {
        const row: string[] = [];
        PERIODS.slice().reverse().forEach((period) => {
          const slot = schedule.find(
            (s) => s.day === day && s.period === period
          );
          if (slot) {
            const cellContent = showTeacherNames
              ? `${slot.subject}\n${slot.teacherName}`
              : slot.subject;
            row.push(cellContent);
          } else {
            row.push("-");
          }
        });
        row.push(day);
        return row;
      });

      autoTable(doc, {
        head: [headers],
        body: body,
        startY: 30,
        styles: {
          font: options.useCustomFont ? "CustomFont" : options.contentFont,
          fontSize: 7,
          halign: "center",
          valign: "middle",
          cellPadding: 4,
        },
        headStyles: {
          fillColor: options.themeColor,
          textColor: 255,
          fontStyle: "normal",
          fontSize: 9,
        },
        columnStyles: {
          [PERIODS.length]: { halign: "right", fontStyle: "normal", fontSize: 9 },
        },
        margin: { left: 25, right: 25 },
      });
    }
  }

  doc.save("جداول_جميع_الصفوف.pdf");
}
