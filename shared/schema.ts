import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const SUBJECTS = [
  "عربي",
  "إنجليزي",
  "رياضيات",
  "كيمياء",
  "فيزياء",
  "أحياء",
  "إسلامية وقرآن",
  "اجتماعيات",
  "جيولوجيا",
  "دستور",
] as const;

export const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"] as const;
export const PERIODS = [1, 2, 3, 4, 5, 6, 7] as const;
export const GRADES = [10, 11, 12] as const;
export const SECTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const teachers = pgTable("teachers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
});

export const scheduleSlots = pgTable("schedule_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull(),
  day: text("day").notNull(),
  period: integer("period").notNull(),
  grade: integer("grade").notNull(),
  section: integer("section").notNull(),
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({ id: true });
export const insertScheduleSlotSchema = createInsertSchema(scheduleSlots).omit({ id: true });

export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Teacher = typeof teachers.$inferSelect;
export type InsertScheduleSlot = z.infer<typeof insertScheduleSlotSchema>;
export type ScheduleSlot = typeof scheduleSlots.$inferSelect;

export type Subject = typeof SUBJECTS[number];
export type Day = typeof DAYS[number];
export type Period = typeof PERIODS[number];
export type Grade = typeof GRADES[number];
export type Section = typeof SECTIONS[number];
