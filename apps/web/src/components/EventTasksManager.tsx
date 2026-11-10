"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  Textarea,
  Badge,
} from "@sharrifna/ui";
import {
  CheckSquare,
  Plus,
  Trash2,
  Calendar,
  User,
  AlertCircle,
  Clock,
  RefreshCw,
  Filter,
  CheckCircle,
} from "lucide-react";
import { EventTask, TaskCategory, TaskPriority, TaskStatus } from "@sharrifna/shared";

interface EventTasksManagerProps {
  eventId: string;
}

const CATEGORY_LABELS: Record<TaskCategory, { ar: string; en: string }> = {
  LOGISTICS: { ar: "لوجستيات وتجهيز", en: "Logistics" },
  CREATIVE: { ar: "تصميم وديكور", en: "Creative & Decor" },
  CATERING: { ar: "ضيافة وإعاشة", en: "Catering" },
  SECURITY: { ar: "أمن وسلامة", en: "Security" },
  PROGRAM: { ar: "فقرات وبرنامج", en: "Program" },
  GENERAL: { ar: "عام وإداري", en: "General" },
  VENUE: { ar: "الموقع والقاعة", en: "Venue & Facilities" },
};

const PRIORITY_BADGES: Record<TaskPriority, { color: string; ar: string; en: string }> = {
  LOW: { color: "bg-blue-900/40 text-blue-300 border-blue-500/30", ar: "منخفضة", en: "Low" },
  MEDIUM: { color: "bg-amber-900/40 text-amber-300 border-amber-500/30", ar: "متوسطة", en: "Medium" },
  HIGH: { color: "bg-orange-900/40 text-orange-300 border-orange-500/30", ar: "عالية", en: "High" },
  URGENT: { color: "bg-red-900/40 text-red-300 border-red-500/30", ar: "عاجلة جداً", en: "Urgent" },
};

export function EventTasksManager({ eventId }: EventTasksManagerProps) {
  const { locale } = useDirection();
  const [tasks, setTasks] = useState<EventTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // Form states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("GENERAL");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [assignedToName, setAssignedToName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/tasks`);
      if (res.ok) {
        const json = await res.json();
        setTasks(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [eventId]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(locale === "ar" ? "يرجى كتابة عنوان المهمة" : "Task title is required");
      return;
    }
    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          priority,
          dueDate: dueDate || undefined,
          assignedToName: assignedToName.trim() || undefined,
        }),
      });

      if (res.ok) {
        setShowCreateModal(false);
        setTitle("");
        setDescription("");
        setDueDate("");
        setAssignedToName("");
        await loadTasks();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setFormError(errJson.error || "Failed to create task");
      }
    } catch {
      setFormError("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleTaskStatus = async (task: EventTask) => {
    const nextStatus: TaskStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
    try {
      const res = await fetch(`/api/v1/events/${eventId}/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus, completedAt: nextStatus === "COMPLETED" ? new Date().toISOString() : null } : t))
        );
      }
    } catch (err) {
      console.error("Failed to toggle task", err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/v1/events/${eventId}/tasks/${taskId}`, { method: "DELETE" });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      }
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
    return true;
  });

  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6 text-start">
      {/* Top Header Card */}
      <Card className="bg-[#252322] border-[#BC9368]/30">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CheckSquare className="w-5 h-5 text-[#BC9368]" />
              <CardTitle className="text-lg text-white">
                {locale === "ar" ? "قائمة المهام ومراحل الإنجاز (Milestones)" : "Event Tasks & Milestones"}
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "تتبع مهام فريق العمل والجاهزية التشغيلية للفعالية بجدولة زمنية دقيقة وتحديد المسؤوليات"
                : "Coordinate operational readiness, assign responsibilities, and track completion."}
            </CardDescription>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowCreateModal(true)}
              className="text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
            >
              <Plus className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5 inline" />
              {locale === "ar" ? "إضافة مهمة جديدة" : "Add Task"}
            </Button>
          </div>
        </CardHeader>

        {/* Progress Metric Bar */}
        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-xs text-[#D4D0CD] mb-1.5">
            <span>
              {locale === "ar" ? `نسبة الإنجاز: ${completedCount} من ${tasks.length} مهمة` : `Progress: ${completedCount} of ${tasks.length} completed`}
            </span>
            <span className="font-mono font-bold text-[#BC9368]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#1B1B1B] overflow-hidden border border-[#5A5759]/30">
            <div
              className="h-full bg-gradient-to-r from-[#BC9368] to-[#D5B490] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30 text-xs">
        <div className="flex items-center gap-1.5 text-[#D4D0CD]">
          <Filter className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "تصفية:" : "Filter:"}</span>
        </div>

        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "ALL", label: locale === "ar" ? "جميع الحالات" : "All Statuses" },
            { value: "TODO", label: locale === "ar" ? "قيد الانتظار" : "To Do" },
            { value: "IN_PROGRESS", label: locale === "ar" ? "قيد التنفيذ" : "In Progress" },
            { value: "COMPLETED", label: locale === "ar" ? "مكتملة" : "Completed" },
            { value: "BLOCKED", label: locale === "ar" ? "معلقة" : "Blocked" },
          ]}
          className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white w-36"
        />

        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: "ALL", label: locale === "ar" ? "جميع الفئات" : "All Categories" },
            { value: "LOGISTICS", label: locale === "ar" ? "لوجستيات وتجهيز" : "Logistics" },
            { value: "CREATIVE", label: locale === "ar" ? "تصميم وديكور" : "Creative & Decor" },
            { value: "CATERING", label: locale === "ar" ? "ضيافة وإعاشة" : "Catering" },
            { value: "SECURITY", label: locale === "ar" ? "أمن وسلامة" : "Security" },
            { value: "PROGRAM", label: locale === "ar" ? "فقرات وبرنامج" : "Program" },
            { value: "GENERAL", label: locale === "ar" ? "عام وإداري" : "General" },
            { value: "VENUE", label: locale === "ar" ? "الموقع والقاعة" : "Venue & Facilities" },
          ]}
          className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white w-40"
        />

        <Button
          onClick={loadTasks}
          variant="ghost"
          size="sm"
          className="ltr:ml-auto rtl:mr-auto text-xs text-[#D4D0CD]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ltr:mr-1 rtl:ml-1 inline ${isLoading ? "animate-spin" : ""}`} />
          {locale === "ar" ? "تحديث" : "Refresh"}
        </Button>
      </div>

      {/* Task Creation Modal Form */}
      {showCreateModal && (
        <Card className="bg-[#1B1B1B] border-[#BC9368] p-5 shadow-xl">
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#BC9368]" />
                {locale === "ar" ? "إضافة مهمة تشغيلية جديدة" : "New Operational Task"}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[#D4D0CD] hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "عنوان المهمة:" : "Task Title:"}
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={locale === "ar" ? "مثال: مراجعة هندسة الصوتيات في القاعة الملكية" : "e.g. Inspect audio equipment"}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "فئة العمل:" : "Category:"}
                </label>
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  options={[
                    { value: "LOGISTICS", label: locale === "ar" ? "لوجستيات وتجهيز" : "Logistics" },
                    { value: "CREATIVE", label: locale === "ar" ? "تصميم وديكور" : "Creative & Decor" },
                    { value: "CATERING", label: locale === "ar" ? "ضيافة وإعاشة" : "Catering" },
                    { value: "SECURITY", label: locale === "ar" ? "أمن وسلامة" : "Security" },
                    { value: "PROGRAM", label: locale === "ar" ? "فقرات وبرنامج" : "Program" },
                    { value: "GENERAL", label: locale === "ar" ? "عام وإداري" : "General" },
                    { value: "VENUE", label: locale === "ar" ? "الموقع والقاعة" : "Venue & Facilities" },
                  ]}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "مستوى الأهمية:" : "Priority:"}
                </label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  options={[
                    { value: "LOW", label: locale === "ar" ? "منخفضة" : "Low" },
                    { value: "MEDIUM", label: locale === "ar" ? "متوسطة" : "Medium" },
                    { value: "HIGH", label: locale === "ar" ? "عالية" : "High" },
                    { value: "URGENT", label: locale === "ar" ? "عاجلة جداً" : "Urgent" },
                  ]}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "تاريخ الاستحقاق:" : "Due Date:"}
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "المسؤول عن التنفيذ:" : "Assignee Name:"}
              </label>
              <Input
                value={assignedToName}
                onChange={(e) => setAssignedToName(e.target.value)}
                placeholder={locale === "ar" ? "مثال: م. فهد العتيبي - مشرف القاعة" : "e.g. Fahad Al-Otaibi"}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "ملاحظات تفصيلية:" : "Description Notes:"}
              </label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={locale === "ar" ? "تفاصيل إضافية لتنفيذ المهمة..." : "Detailed instructions..."}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#5A5759]/30">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-[#D4D0CD]"
              >
                {locale === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
              >
                {isSubmitting
                  ? (locale === "ar" ? "جارٍ الحفظ..." : "Saving...")
                  : (locale === "ar" ? "حفظ المهمة" : "Save Task")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tasks List Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-[#D4D0CD]">
          <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#BC9368]" />
          <span>{locale === "ar" ? "جارٍ تحميل المهام..." : "Loading tasks..."}</span>
        </div>
      ) : filteredTasks.length === 0 ? (
        <Card className="p-8 text-center text-xs text-[#D4D0CD] bg-[#252322]/50 border-dashed border-[#5A5759]/40">
          <CheckSquare className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#BC9368]" />
          <p className="font-semibold text-white mb-1">
            {locale === "ar" ? "لا توجد مهام مسجلة مطابقة" : "No matching tasks found"}
          </p>
          <p className="text-[11px] text-[#5A5759]">
            {locale === "ar" ? "أضف مهام العمل لمتابعة خطة الجاهزية التشغيلية" : "Create tasks to coordinate event execution."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((t) => {
            const isCompleted = t.status === "COMPLETED";
            const priorityInfo = PRIORITY_BADGES[t.priority] || PRIORITY_BADGES.MEDIUM;
            const categoryLabel = CATEGORY_LABELS[t.category] || CATEGORY_LABELS.GENERAL;

            return (
              <Card
                key={t.id}
                className={`p-4 transition-all border ${
                  isCompleted
                    ? "bg-[#1E1E1E]/60 border-emerald-500/30 opacity-75"
                    : "bg-[#252322] border-[#5A5759]/40 hover:border-[#BC9368]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 flex-1">
                    <button
                      onClick={() => handleToggleTaskStatus(t)}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isCompleted
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "border-[#5A5759] hover:border-[#BC9368] text-transparent"
                      }`}
                      title={isCompleted ? "Reopen" : "Complete"}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </button>

                    <div className="space-y-1 flex-1">
                      <h4
                        className={`text-sm font-semibold text-white ${
                          isCompleted ? "line-through text-[#5A5759]" : ""
                        }`}
                      >
                        {t.title}
                      </h4>

                      {t.description && (
                        <p className="text-xs text-[#D4D0CD] leading-relaxed line-clamp-2">
                          {t.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#D4D0CD]">
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${priorityInfo.color}`}>
                          {locale === "ar" ? priorityInfo.ar : priorityInfo.en}
                        </span>

                        <span className="px-2 py-0.5 rounded-full bg-[#1B1B1B] border border-[#5A5759]/30 text-[10px]">
                          {locale === "ar" ? categoryLabel.ar : categoryLabel.en}
                        </span>

                        {t.dueDate && (
                          <span className="flex items-center gap-1 font-mono text-[10px] text-[#BC9368]">
                            <Calendar className="w-3 h-3" />
                            {t.dueDate}
                          </span>
                        )}

                        {t.assignedToName && (
                          <span className="flex items-center gap-1 text-[10px] text-[#D4D0CD]">
                            <User className="w-3 h-3 text-[#BC9368]" />
                            {t.assignedToName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTask(t.id)}
                    className="text-[#5A5759] hover:text-red-400 p-1"
                    title={locale === "ar" ? "حذف" : "Delete"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
