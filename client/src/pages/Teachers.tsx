import { useState } from "react";
import { useLocation } from "wouter";
import { Plus, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import TeacherCard from "@/components/TeacherCard";
import TeacherFormDialog from "@/components/TeacherFormDialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Subject, Teacher, ScheduleSlot } from "@shared/schema";
import { exportTeacherSchedulePDF, exportAllTeachersPDF } from "@/lib/pdfGenerator";
import type { ScheduleSlotData } from "@/types/schedule";

export default function Teachers() {
  const [showTeacherDialog, setShowTeacherDialog] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: teachers = [], isLoading } = useQuery<Teacher[]>({
    queryKey: ["/api/teachers"],
  });

  const { data: allSlots = [] } = useQuery<ScheduleSlot[]>({
    queryKey: ["/api/schedule-slots"],
  });

  const createTeacherMutation = useMutation({
    mutationFn: async (data: { name: string; subject: Subject }) => {
      const response = await apiRequest<Teacher>("/api/teachers", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: (teacher) => {
      queryClient.invalidateQueries({ queryKey: ["/api/teachers"] });
      toast({
        title: "تم إنشاء المعلم بنجاح",
        description: `تم إضافة ${teacher.name} - ${teacher.subject}`,
      });
      setShowTeacherDialog(false);
      setLocation(`/teacher/${teacher.id}`);
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إنشاء المعلم",
        variant: "destructive",
      });
    },
  });

  const deleteTeacherMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/teachers/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teachers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/schedule-slots"] });
      // Invalidate all class schedules since deleting a teacher affects them
      queryClient.invalidateQueries({
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          query.queryKey[0] === '/api/class-schedules'
      });
      toast({
        title: "تم الحذف",
        description: "تم حذف المعلم بنجاح",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف المعلم",
        variant: "destructive",
      });
    },
  });

  const handleCreateTeacher = (name: string, subject: Subject) => {
    createTeacherMutation.mutate({ name, subject });
  };

  const handleEditTeacher = (id: string) => {
    setLocation(`/teacher/${id}`);
  };

  const handleDeleteTeacher = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المعلم؟ سيتم حذف جميع حصصه أيضاً.")) {
      deleteTeacherMutation.mutate(id);
    }
  };

  const handleExportPDF = async (id: string) => {
    const teacher = teachers.find(t => t.id === id);
    if (!teacher) return;
    
    const teacherSlots: ScheduleSlotData[] = allSlots
      .filter(slot => slot.teacherId === id)
      .map(slot => ({
        day: slot.day,
        period: slot.period,
        grade: slot.grade,
        section: slot.section,
      }));
    
    try {
      await exportTeacherSchedulePDF(teacher, teacherSlots);
      toast({
        title: "تم التصدير",
        description: `تم تصدير جدول ${teacher.name} بنجاح`,
      });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تصدير PDF",
        variant: "destructive",
      });
    }
  };

  const handleExportAllPDF = async () => {
    if (teachers.length === 0) {
      toast({
        title: "تنبيه",
        description: "لا يوجد معلمون لتصديرهم",
      });
      return;
    }
    
    try {
      await exportAllTeachersPDF(teachers, allSlots);
      toast({
        title: "تم التصدير",
        description: `تم تصدير جداول ${teachers.length} معلم بنجاح`,
      });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تصدير PDF",
        variant: "destructive",
      });
    }
  };

  const getTeacherSlotCount = (teacherId: string) => {
    return allSlots.filter(slot => slot.teacherId === teacherId).length;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">جاري التحميل...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold font-heading">المعلمون</h1>
              <p className="text-muted-foreground font-body mt-1">
                إدارة جداول المعلمين وتصديرها ({teachers.length} معلم)
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleExportAllPDF}
                className="gap-2"
                data-testid="button-export-all"
              >
                <FileDown className="h-4 w-4" />
                تصدير الكل PDF
              </Button>
              <Button
                onClick={() => setShowTeacherDialog(true)}
                disabled={createTeacherMutation.isPending}
                className="gap-2"
                data-testid="button-add-teacher"
              >
                <Plus className="h-5 w-5" />
                إضافة معلم
              </Button>
            </div>
          </div>

          {teachers.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground font-body mb-4">
                لا يوجد معلمون حالياً
              </p>
              <Button onClick={() => setShowTeacherDialog(true)}>
                <Plus className="h-5 w-5 ml-2" />
                إضافة معلم جديد
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {teachers.map((teacher) => (
                <TeacherCard
                  key={teacher.id}
                  id={teacher.id}
                  name={teacher.name}
                  subject={teacher.subject as any}
                  completedSlots={getTeacherSlotCount(teacher.id)}
                  totalSlots={35}
                  onEdit={handleEditTeacher}
                  onDelete={handleDeleteTeacher}
                  onExportPDF={handleExportPDF}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <TeacherFormDialog
        open={showTeacherDialog}
        onClose={() => setShowTeacherDialog(false)}
        onSave={handleCreateTeacher}
      />
    </div>
  );
}
