import { useState } from "react";
import { FileDown, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ClassScheduleTable from "@/components/ClassScheduleTable";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import type { ClassScheduleSlot } from "@/components/ClassScheduleTable";
import type { Teacher, ScheduleSlot } from "@shared/schema";
import { GRADES, SECTIONS } from "@shared/schema";
import { exportClassSchedulePDF, exportAllClassesPDF } from "@/lib/pdfGenerator";

export default function Classes() {
  const [selectedGrade, setSelectedGrade] = useState<string>("10");
  const [selectedSection, setSelectedSection] = useState<string>("1");
  const [showTeacherNames, setShowTeacherNames] = useState(true);
  const { toast } = useToast();

  const { data: classSchedule = [], isLoading } = useQuery<ClassScheduleSlot[]>({
    queryKey: [`/api/class-schedules/${selectedGrade}/${selectedSection}`],
  });

  const { data: allSlots = [] } = useQuery<ScheduleSlot[]>({
    queryKey: ["/api/schedule-slots"],
  });

  const { data: allTeachers = [] } = useQuery<Teacher[]>({
    queryKey: ["/api/teachers"],
  });

  const handleExportPDF = async () => {
    try {
      await exportClassSchedulePDF(
        parseInt(selectedGrade),
        parseInt(selectedSection),
        classSchedule,
        showTeacherNames
      );
      toast({
        title: "تم التصدير",
        description: `تم تصدير جدول الصف ${selectedGrade}/${selectedSection} بنجاح`,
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
    try {
      await exportAllClassesPDF(allSlots, allTeachers, showTeacherNames);
      toast({
        title: "تم التصدير",
        description: "تم تصدير جداول جميع الصفوف بنجاح (10/1 - 12/8)",
      });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تصدير PDF",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold font-heading">جداول الصفوف</h1>
              <p className="text-muted-foreground font-body mt-1">
                عرض وتصدير جداول الحصص لجميع الصفوف
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleExportAllPDF}
              className="gap-2"
              data-testid="button-export-all-classes"
            >
              <FileDown className="h-4 w-4" />
              تصدير جميع الجداول PDF
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-4 bg-card rounded-lg border border-card-border">
            <div className="flex items-center gap-3">
              <Label htmlFor="grade" className="font-accent whitespace-nowrap">
                الصف:
              </Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger
                  id="grade"
                  className="w-32"
                  data-testid="select-class-grade"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GRADES.map((g) => (
                    <SelectItem key={g} value={g.toString()}>
                      الصف {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3">
              <Label htmlFor="section" className="font-accent whitespace-nowrap">
                الشعبة:
              </Label>
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger
                  id="section"
                  className="w-32"
                  data-testid="select-class-section"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS.map((s) => (
                    <SelectItem key={s} value={s.toString()}>
                      الشعبة {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 mr-auto">
              <Switch
                id="show-teachers"
                checked={showTeacherNames}
                onCheckedChange={setShowTeacherNames}
                data-testid="switch-show-teachers"
              />
              <Label htmlFor="show-teachers" className="font-accent cursor-pointer">
                {showTeacherNames ? (
                  <span className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    عرض أسماء المعلمين
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <EyeOff className="h-4 w-4" />
                    إخفاء أسماء المعلمين
                  </span>
                )}
              </Label>
            </div>

            <Button
              onClick={handleExportPDF}
              className="gap-2"
              data-testid="button-export-current"
            >
              <FileDown className="h-4 w-4" />
              تصدير الجدول الحالي
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">جاري التحميل...</p>
            </div>
          ) : (
            <ClassScheduleTable
              grade={parseInt(selectedGrade)}
              section={parseInt(selectedSection)}
              slots={classSchedule}
              showTeacherNames={showTeacherNames}
            />
          )}
        </div>
      </div>
    </div>
  );
}
