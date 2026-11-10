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
  Textarea,
  Badge,
} from "@sharrifna/ui";
import {
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Star,
  MapPin,
  User,
  Printer,
  Calendar,
} from "lucide-react";
import { TimelineItem, TimelineConflict, timeToMinutes } from "@sharrifna/shared";

interface RunOfShowManagerProps {
  eventId: string;
}

export function RunOfShowManager({ eventId }: RunOfShowManagerProps) {
  const { locale } = useDirection();
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [conflicts, setConflicts] = useState<TimelineConflict[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFieldMode, setIsFieldMode] = useState(false);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("19:30");
  const [location, setLocation] = useState("");
  const [responsiblePerson, setResponsiblePerson] = useState("");
  const [notes, setNotes] = useState("");
  const [isKeyMoment, setIsKeyMoment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadTimeline = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/timeline`);
      if (res.ok) {
        const json = await res.json();
        setItems(json.data.items || []);
        setConflicts(json.data.conflicts || []);
      }
    } catch (err) {
      console.error("Failed to load timeline", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTimeline();
  }, [eventId]);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(locale === "ar" ? "يرجى كتابة عنوان الفقرة" : "Activity title required");
      return;
    }
    if (startTime >= endTime) {
      setFormError(locale === "ar" ? "وقت البداية يجب أن يسبق وقت النهاية" : "Start time must precede end time");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/timeline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          startTime,
          endTime,
          location: location.trim() || undefined,
          responsiblePerson: responsiblePerson.trim() || undefined,
          notes: notes.trim() || undefined,
          isKeyMoment,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        setTitle("");
        setDescription("");
        setLocation("");
        setResponsiblePerson("");
        setNotes("");
        setIsKeyMoment(false);
        await loadTimeline();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setFormError(errJson.error || "Failed to create activity");
      }
    } catch {
      setFormError("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/v1/events/${eventId}/timeline/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        await loadTimeline();
      }
    } catch (err) {
      console.error("Failed to delete timeline item", err);
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const reordered = [...items];
    const temp = reordered[index]!;
    reordered[index] = reordered[targetIndex]!;
    reordered[targetIndex] = temp;

    setItems(reordered);

    try {
      await fetch(`/api/v1/events/${eventId}/timeline`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
      });
    } catch (err) {
      console.error("Failed to save reorder", err);
    }
  };

  return (
    <div className="space-y-6 text-start">
      {/* Header Banner */}
      <Card className="bg-[#252322] border-[#BC9368]/30">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-5 h-5 text-[#BC9368]" />
              <CardTitle className="text-lg text-white">
                {locale === "ar" ? "الجدول الزمني وسير الفعالية (Run of Show)" : "Event-Day Run of Show"}
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "خطة تشغيل دقيقة تسلسلية لفقرات يوم الفعالية مع فحص التضاربات الزمنية والمواقع وتعيين المسؤولين"
                : "Chronological operational schedule with conflict detection and cues."}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              onClick={() => setIsFieldMode((prev) => !prev)}
              variant="outline"
              size="sm"
              className="text-xs border-[#BC9368]/40 text-[#D5B490]"
            >
              <Printer className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5 inline" />
              {isFieldMode
                ? (locale === "ar" ? "الوضع القياسي" : "Standard View")
                : (locale === "ar" ? "وضع التشغيل الميداني" : "Field Mode")}
            </Button>

            <Button
              onClick={() => setShowAddModal(true)}
              className="text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
            >
              <Plus className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5 inline" />
              {locale === "ar" ? "إضافة فقرة زمنية" : "Add Activity"}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Conflict Warning Alert Box */}
      {conflicts.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-2 text-xs text-amber-200">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>
              {locale === "ar"
                ? `تم رصد ${conflicts.length} تداخل زمني في الجدول التشغيلي`
                : `${conflicts.length} timeline schedule conflicts detected`}
            </span>
          </div>
          <ul className="space-y-1 list-disc ltr:pl-5 rtl:pr-5 text-[11px] text-amber-300/90">
            {conflicts.map((c, idx) => (
              <li key={idx}>
                <span className="font-semibold">{c.itemATitle}</span> ↔ <span className="font-semibold">{c.itemBTitle}</span>: {c.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Add Activity Modal Form */}
      {showAddModal && (
        <Card className="bg-[#1B1B1B] border-[#BC9368] p-5 shadow-xl">
          <form onSubmit={handleCreateItem} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#BC9368]" />
                {locale === "ar" ? "إضافة فقرة جديدة في الجدول الزمني" : "Add Run-of-Show Activity"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#D4D0CD] hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "عنوان الفقرة / النشاط:" : "Activity Title:"}
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={locale === "ar" ? "مثال: الكلمة الافتتاحية وعرض الفيديو الوثائقي" : "e.g. Opening Keynote Speech"}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "وقت البداية (24h):" : "Start Time (HH:MM):"}
                </label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "وقت النهاية (24h):" : "End Time (HH:MM):"}
                </label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "الموقع / القاعة:" : "Location / Stage:"}
                </label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={locale === "ar" ? "مثال: القاعة الكبرى - المسرح الرئيسي" : "e.g. Main Auditorium Stage"}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "المسؤول / مقدم الفقرة:" : "Person in Charge / MC:"}
                </label>
                <Input
                  value={responsiblePerson}
                  onChange={(e) => setResponsiblePerson(e.target.value)}
                  placeholder={locale === "ar" ? "مثال: مخرج الحفل ومقدم المراسم" : "e.g. Stage Manager"}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "توجيهات وملاحظات تشغيلية (Cues):" : "Operational Cues & Notes:"}
              </label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={locale === "ar" ? "مثال: تعتيم الإضاءة بنسبة 50% وتشغيل الموسيقى التصويرية..." : "Lighting cues, mic checks..."}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="keyMomentCheck"
                checked={isKeyMoment}
                onChange={(e) => setIsKeyMoment(e.target.checked)}
                className="accent-[#BC9368] rounded"
              />
              <label htmlFor="keyMomentCheck" className="text-xs text-white cursor-pointer select-none">
                {locale === "ar" ? "تمييز كلحظة رئيسية بارزة (Key Moment)" : "Mark as Key Moment"}
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#5A5759]/30">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowAddModal(false)}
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
                  : (locale === "ar" ? "إضافة للجدول" : "Add to Schedule")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Chronological Timeline List */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-[#D4D0CD]">
          <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#BC9368]" />
          <span>{locale === "ar" ? "جارٍ تحميل الجدول الزمني..." : "Loading timeline..."}</span>
        </div>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-xs text-[#D4D0CD] bg-[#252322]/50 border-dashed border-[#5A5759]/40">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#BC9368]" />
          <p className="font-semibold text-white mb-1">
            {locale === "ar" ? "لم يتم إدخال فقرات الجدول الزمني بعد" : "No timeline activities defined"}
          </p>
          <p className="text-[11px] text-[#5A5759]">
            {locale === "ar" ? "أضف أوقات ومواقع فقرات المناسبة لتنظيم تدفق يوم الحفل" : "Add activities to coordinate event day flow."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => {
            const durationMins = timeToMinutes(item.endTime) - timeToMinutes(item.startTime);
            const hasConflict = conflicts.some((c) => c.itemAId === item.id || c.itemBId === item.id);

            return (
              <Card
                key={item.id}
                className={`p-4 transition-all border ${
                  hasConflict
                    ? "bg-[#25201A] border-amber-500/50"
                    : item.isKeyMoment
                    ? "bg-[#252322] border-[#BC9368]/60 shadow-md"
                    : "bg-[#201F1F] border-[#5A5759]/40"
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  {/* Left: Time and Title */}
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 min-w-[70px] text-center">
                      <span className="font-mono text-xs font-bold text-[#D5B490]">{item.startTime}</span>
                      <span className="text-[10px] text-[#5A5759] font-mono">{item.endTime}</span>
                      <span className="text-[9px] text-[#BC9368] mt-0.5">{durationMins}m</span>
                    </div>

                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-white">{item.title}</h4>
                        {item.isKeyMoment && (
                          <Badge variant="gold" className="text-[9px]">
                            <Star className="w-2.5 h-2.5 ltr:mr-1 rtl:ml-1 inline fill-current" />
                            {locale === "ar" ? "لحظة رئيسية" : "Key Moment"}
                          </Badge>
                        )}
                        {hasConflict && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-amber-950/60 text-amber-300 border border-amber-500/40 font-semibold">
                            {locale === "ar" ? "تضارب زمني" : "Conflict"}
                          </span>
                        )}
                      </div>

                      {item.description && (
                        <p className="text-xs text-[#D4D0CD] leading-relaxed">{item.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#D4D0CD]">
                        {item.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#BC9368]" />
                            {item.location}
                          </span>
                        )}

                        {item.responsiblePerson && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-[#BC9368]" />
                            {item.responsiblePerson}
                          </span>
                        )}

                        {item.notes && (
                          <span className="text-[10px] text-amber-300/80 italic">
                            [{item.notes}]
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  {!isFieldMode && (
                    <div className="flex items-center gap-1 self-end sm:self-center">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        className="p-1 text-[#D4D0CD] hover:text-white disabled:opacity-20"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={index === items.length - 1}
                        className="p-1 text-[#D4D0CD] hover:text-white disabled:opacity-20"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1 text-[#5A5759] hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
