import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowRight, Save, FileDown } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import ScheduleGrid from "@/components/ScheduleGrid";
import SlotSelectorDialog from "@/components/SlotSelectorDialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ScheduleSlotData } from "@/types/schedule";
import type { Teacher, ScheduleSlot } from "@shared/schema";
import SubjectBadge from "@/components/SubjectBadge";
import { exportTeacherSchedulePDF } from "@/lib/pdfGenerator";

export default function TeacherSchedule() {
  const [, params] = useRoute("/teacher/:id");
  const [, setLocation] = useLocation();
  const teacherId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [slots, setSlots] = useState<ScheduleSlotData[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{
    day: string;
    period: number;
  } | null>(null);

  const { data: teacher, isLoading: teacherLoading } = useQuery<Teacher>({
    queryKey: [`/api/teachers/${teacherId}`],
    enabled: !!teacherId,
  });

  const { data: teacherSlots = [], isLoading: slotsLoading } = useQuery<ScheduleSlot[]>({
    queryKey: [`/api/teachers/${teacherId}/schedule-slots`],
    enabled: !!teacherId,
  });

  useEffect(() => {
    if (teacherSlots) {
      const formattedSlots: ScheduleSlotData[] = teacherSlots.map(slot => ({
        day: slot.day,
        period: slot.period,
        grade: slot.grade,
        section: slot.section,
      }));
      setSlots(formattedSlots);
    }
  }, [teacherSlots]);

  const saveScheduleMutation = useMutation({
    mutationFn: async (slotsToSave: ScheduleSlotData[]) => {
      const response = await apiRequest<ScheduleSlot[]>(
        `/api/teachers/${teacherId}/schedule-slots/batch`,
        {
          method: "POST",
          body: JSON.stringify({ slots: slotsToSave }),
        }
      );
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/teachers/${teacherId}/schedule-slots`] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-slots"] });
      // Invalidate all class schedules since they depend on teacher schedules
      queryClient.invalidateQueries({
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          query.queryKey[0] === '/api/class-schedules'
      });
      toast({
        title: "تم الحفظ",
        description: "تم حفظ الجدول بنجاح",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حفظ الجدول",
        variant: "destructive",
      });
    },
  });

  if (!teacherId) {
    setLocation("/teachers");
    return null;
  }

  if (teacherLoading || slotsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">جاري التحميل...</p>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">المعلم غير موجود</p>
          <Link href="/teachers">
            <Button>العودة للمعلمين</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSlotClick = (day: string, period: number) => {
    setSelectedSlot({ day, period });
  };

  const handleSaveSlot = (grade: number, section: number) => {
    if (!selectedSlot) return;

    const existingIndex = slots.findIndex(
      (s) => s.day === selectedSlot.day && s.period === selectedSlot.period
    );

    let newSlots: ScheduleSlotData[];
    if (existingIndex >= 0) {
      newSlots = [...slots];
      newSlots[existingIndex] = { ...selectedSlot, grade, section };
    } else {
      newSlots = [...slots, { ...selectedSlot, grade, section }];
    }

    setSlots(newSlots);
    setSelectedSlot(null);
  };

  const handleSave = () => {
    saveScheduleMutation.mutate(slots);
  };

  const handleExportPDF = async () => {
    if (!teacher) return;
    try {
      await exportTeacherSchedulePDF(teacher, slots);
      toast({
        title: "تم التصدير",
        description: "تم تصدير الجدول بنجاح",
      });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تصدير PDF",
        variant: "destructive",
      });
    }
  };

  const existingSlot = selectedSlot
    ? slots.find(
        (s) => s.day === selectedSlot.day && s.period === selectedSlot.period
      )
    : undefined;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-3">
              <Link href="/teachers">
                <Button variant="ghost" className="gap-2 -mr-3" data-testid="button-back">
                  <ArrowRight className="h-4 w-4" />
                  العودة للمعلمين
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold font-heading">{teacher.name}</h1>
                <div className="mt-2">
                  <SubjectBadge subject={teacher.subject as any} />
                </div>
              </div>
              <p className="text-muted-foreground font-body">
                اختر الحصص وحدد الصف والشعبة لكل حصة
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleExportPDF}
                className="gap-2"
                data-testid="button-export-pdf"
              >
                <FileDown className="h-4 w-4" />
                تصدير PDF
              </Button>
              <Button
                onClick={handleSave}
                disabled={saveScheduleMutation.isPending}
                className="gap-2"
                data-testid="button-save"
              >
                <Save className="h-4 w-4" />
                {saveScheduleMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
            </div>
          </div>

          <div className="bg-card/50 rounded-lg p-4 border border-card-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground font-body">
                الحصص المكتملة
              </span>
              <span className="font-semibold font-data">
                {slots.length} / 35
              </span>
            </div>
            <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${(slots.length / 35) * 100}%` }}
              />
            </div>
          </div>

          <ScheduleGrid slots={slots} onSlotClick={handleSlotClick} />
        </div>
      </div>

      <SlotSelectorDialog
        open={selectedSlot !== null}
        onClose={() => setSelectedSlot(null)}
        onSave={handleSaveSlot}
        day={selectedSlot?.day || ""}
        period={selectedSlot?.period || 1}
        initialGrade={existingSlot?.grade}
        initialSection={existingSlot?.section}
      />
    </div>
  );
}
