"use client";

import React, { useState, useEffect } from "react";
import jsQR from "jsqr";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Input,
} from "@sharrifna/ui";
import {
  QrCode,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Camera,
  Search,
  UserCheck,
  RefreshCw,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Armchair,
} from "lucide-react";

interface GateScannerProps {
  eventId: string;
}

function playAdmissionChime(type: "success" | "warning" | "error") {
  try {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "success") {
      // Pleasant two-tone ascending chime (880Hz -> 1320Hz)
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === "warning") {
      // Two-tone warning buzz (440Hz -> 330Hz)
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(330, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else {
      // Low reject buzz (220Hz sawtooth)
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {
    // AudioContext blocked or not allowed, ignore safely
  }
}

function triggerHapticFeedback(type: "success" | "warning" | "error") {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      if (type === "success") {
        navigator.vibrate(80);
      } else if (type === "warning") {
        navigator.vibrate([100, 50, 100]);
      } else {
        navigator.vibrate([200, 100, 200]);
      }
    }
  } catch {
    // ignore
  }
}

export function GateScanner({ eventId }: GateScannerProps) {
  const { locale, direction } = useDirection();
  const [activeMode, setActiveMode] = useState<"scan" | "manual" | "dashboard">("scan");

  // Camera / Scan states
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastScannedPayload, setLastScannedPayload] = useState<string>("");
  const [lastScannedTime, setLastScannedTime] = useState<number>(0);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const scanCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [manualTokenInput, setManualTokenInput] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Gates & Device
  const [gates, setGates] = useState<any[]>([]);
  const [selectedGateId, setSelectedGateId] = useState<string>("");
  const [deviceId] = useState<string>(() => `dev_${Math.random().toString(36).substring(2, 9)}`);

  // Manual search states
  const [searchQuery, setSearchQuery] = useState("");
  const [attendeeResults, setAttendeeResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Dashboard Telemetry states
  const [metrics, setMetrics] = useState<any>(null);
  const [feed, setFeed] = useState<any[]>([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);

  // Load gates on mount
  useEffect(() => {
    async function fetchGates() {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/gates`);
        if (res.ok) {
          const json = await res.json();
          setGates(json.gates || []);
          if (json.gates?.length > 0) {
            setSelectedGateId(json.gates[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load gates", err);
      }
    }
    fetchGates();
  }, [eventId]);

  // Load dashboard metrics & feed
  const loadDashboard = async () => {
    setIsLoadingDashboard(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/check-ins`);
      if (res.ok) {
        const json = await res.json();
        setMetrics(json.metrics);
        setFeed(json.feed || []);
      }
    } catch (err) {
      console.error("Failed to load attendance", err);
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  // Auto-refresh telemetry on tab switch & periodic 6s polling when visible
  useEffect(() => {
    if (activeMode !== "dashboard") return;
    loadDashboard();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        loadDashboard();
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [activeMode, eventId]);

  // Camera stream lifecycle
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    setScanResult(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        locale === "ar"
          ? "متصفحك لا يدعم فتح الكاميرا المباشرة. يرجى استخدام الإدخال اليدوي."
          : "Camera API not supported on this browser. Please use manual code entry."
      );
      return;
    }

    try {
      // Rear-camera preference on mobile devices (facingMode: 'environment')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsScanning(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError(
          locale === "ar"
            ? "تم رفض إذن الوصول للكاميرا. يرجى تفعيل إذن الكاميرا من إعدادات المتصفح."
            : "Camera permission denied. Please allow camera access in browser settings."
        );
      } else {
        setCameraError(
          locale === "ar"
            ? `تعذر تشغيل الكاميرا: ${err.message || "خطأ غير معروف"}`
            : `Failed to initialize camera: ${err.message || "Unknown error"}`
        );
      }
      setIsScanning(false);
    }
  };

  // Real frame decoding loop: native BarcodeDetector with universal jsQR fallback (iOS Safari / Firefox / Desktop)
  useEffect(() => {
    if (!isScanning) return;
    let animationFrameId: number;
    let isDetecting = false;
    let lastJsQrAttemptAt = 0;

    const hasBarcodeDetector = typeof window !== "undefined" && "BarcodeDetector" in window;
    const barcodeDetector = hasBarcodeDetector
      ? new (window as any).BarcodeDetector({ formats: ["qr_code"] })
      : null;

    if (!barcodeDetector && typeof document !== "undefined" && !scanCanvasRef.current) {
      scanCanvasRef.current = document.createElement("canvas");
    }

    const processDecodedValue = (rawValue: string | undefined | null) => {
      if (!rawValue) return;
      const now = Date.now();
      if (rawValue !== lastScannedPayload || now - lastScannedTime > 2000) {
        setLastScannedPayload(rawValue);
        setLastScannedTime(now);
        handleScanSubmit(rawValue);
      }
    };

    const detectFrame = async () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && !isDetecting) {
        if (barcodeDetector) {
          try {
            isDetecting = true;
            const barcodes = await barcodeDetector.detect(video);
            if (barcodes && barcodes.length > 0) {
              processDecodedValue(barcodes[0].rawValue);
            }
          } catch {
            // Frame decode skip
          } finally {
            isDetecting = false;
          }
        } else {
          const now = Date.now();
          if (now - lastJsQrAttemptAt >= 180 && scanCanvasRef.current && video.videoWidth > 0 && video.videoHeight > 0) {
            lastJsQrAttemptAt = now;
            try {
              const canvas = scanCanvasRef.current;
              const targetWidth = Math.min(640, video.videoWidth);
              const scale = targetWidth / video.videoWidth;
              const targetHeight = Math.max(1, Math.round(video.videoHeight * scale));
              if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
                canvas.width = targetWidth;
                canvas.height = targetHeight;
              }
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
                const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
                const decoded = jsQR(imgData.data, targetWidth, targetHeight, {
                  inversionAttempts: "dontInvert",
                });
                if (decoded?.data) {
                  processDecodedValue(decoded.data);
                }
              }
            } catch {
              // Ignore transient canvas read failure
            }
          }
        }
      }
      animationFrameId = requestAnimationFrame(detectFrame);
    };

    animationFrameId = requestAnimationFrame(detectFrame);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isScanning, lastScannedPayload, lastScannedTime]);

  // Clean up camera stream on unmount or tab switch
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [activeMode]);

  // Global Keyboard Wedge Buffer Listener for USB / Bluetooth Barcode & QR Scanners
  useEffect(() => {
    let keyBuffer = "";
    let lastKeyTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // If typing inside an unrelated search input or textarea, let it pass normally
      const activeEl = document.activeElement;
      const isInsideOtherInput =
        activeEl &&
        (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA") &&
        activeEl.getAttribute("data-scanner-input") !== "true";

      if (isInsideOtherInput) {
        return;
      }

      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTime;
      lastKeyTime = currentTime;

      // Barcode scanners output characters rapidly (< 70ms between keys).
      // If timeDiff > 80ms, human typing or pause occurred, so reset buffer.
      if (timeDiff > 80) {
        keyBuffer = "";
      }

      if (e.key === "Enter" || e.key === "Tab") {
        const trimmed = keyBuffer.trim();
        // Hardware scanners typically output tokens like CRED-..., ADMIT-..., REG-..., TKT-...
        if (trimmed.length >= 4) {
          e.preventDefault();
          keyBuffer = "";
          handleScanSubmit(trimmed);
          return;
        }
        keyBuffer = "";
      } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        keyBuffer += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedGateId, deviceId, eventId, isProcessing]);

  // Process Scan Submission
  const handleScanSubmit = async (credential: string) => {
    if (!credential || isProcessing) return;
    setIsProcessing(true);
    setScanResult(null);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/check-in/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credential: credential.trim(),
          gateId: selectedGateId || undefined,
          deviceId,
        }),
      });

      const data = await res.json();
      setScanResult(data);

      if (data.status === "VALID_CHECKED_IN") {
        playAdmissionChime("success");
        triggerHapticFeedback("success");
      } else if (data.status === "ALREADY_CHECKED_IN") {
        playAdmissionChime("warning");
        triggerHapticFeedback("warning");
      } else {
        playAdmissionChime("error");
        triggerHapticFeedback("error");
      }
    } catch (err) {
      playAdmissionChime("error");
      triggerHapticFeedback("error");
      setScanResult({
        status: "ERROR",
        message: locale === "ar" ? "تعذر الاتصال بالخادم، لم يتم تسجيل الدخول" : "Server unavailable, admission not recorded",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Search attendees for manual fallback
  const handleSearchAttendees = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/attendees?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const json = await res.json();
        setAttendeeResults(json.attendees || []);
      }
    } catch (err) {
      console.error("Attendee search failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Perform Manual Check-In
  const handleManualCheckIn = async (attendee: any) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/check-in/manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: attendee.sourceType,
          sourceId: attendee.id,
          gateId: selectedGateId || undefined,
          reason: "Manual verification at gate",
        }),
      });
      const data = await res.json();
      setScanResult(data);

      if (data.status === "VALID_CHECKED_IN") {
        playAdmissionChime("success");
        triggerHapticFeedback("success");
      } else if (data.status === "ALREADY_CHECKED_IN") {
        playAdmissionChime("warning");
        triggerHapticFeedback("warning");
      } else {
        playAdmissionChime("error");
        triggerHapticFeedback("error");
      }

      // Refresh search results
      handleSearchAttendees();
    } catch (err) {
      playAdmissionChime("error");
      triggerHapticFeedback("error");
      setScanResult({
        status: "ERROR",
        message: locale === "ar" ? "فشل التحضير اليدوي" : "Manual check-in failed",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 text-start">
      {/* Top Gate & Mode Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl bg-[#252322] border border-[#5A5759]/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368]">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#FFFFFF]">
                {locale === "ar" ? "بوابة التحضير والتحقق الذكي" : "Smart Gate & Admission Scanner"}
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {locale === "ar" ? "USB / BT / كاميرا" : "USB / BT / Camera Ready"}
              </span>
            </div>
            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "تحقق فوري من التذاكر وبطاقات المرور مع حماية التكرار الذرية" : "Real-time atomic admission & anti-duplicate protection"}
            </p>
          </div>
        </div>

        {/* Gate selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#D4D0CD]">{locale === "ar" ? "البوابة الحالية:" : "Current Gate:"}</span>
          <select
            value={selectedGateId}
            onChange={(e) => setSelectedGateId(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
          >
            <option value="">{locale === "ar" ? "البوابة العامة" : "Main Gate"}</option>
            {gates.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#5A5759]/30 pb-2">
        <button
          onClick={() => { setActiveMode("scan"); setScanResult(null); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeMode === "scan"
              ? "bg-[#BC9368] text-[#0C0A0A]"
              : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF]"
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          {locale === "ar" ? "ماسح الكاميرا الفوري" : "Camera Scanner"}
        </button>

        <button
          onClick={() => { setActiveMode("manual"); setScanResult(null); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeMode === "manual"
              ? "bg-[#BC9368] text-[#0C0A0A]"
              : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF]"
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          {locale === "ar" ? "رمز دخول يدوي احتياطي" : "Backup Manual Lookup"}
        </button>

        <button
          onClick={() => setActiveMode("dashboard")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            activeMode === "dashboard"
              ? "bg-[#BC9368] text-[#0C0A0A]"
              : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF]"
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          {locale === "ar" ? "لوحة الحضور المباشرة" : "Live Attendance"}
        </button>
      </div>

      {/* Mode 1: Rapid Scanner Screen */}
      {activeMode === "scan" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scanner Viewfinder / Input */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="p-6 text-center space-y-4">
              {/* Real Video Element & Viewfinder Canvas */}
              <div className="relative aspect-video max-w-md mx-auto rounded-2xl bg-[#1B1B1B] border-2 border-dashed border-[#BC9368]/50 flex flex-col items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${isScanning ? "block" : "hidden"}`}
                />

                {!isScanning && (
                  <div className="p-6 text-center flex flex-col items-center">
                    <QrCode className="w-16 h-16 text-[#BC9368]/60 animate-pulse mb-3" />
                    <p className="text-xs text-[#FFFFFF] font-semibold">
                      {locale === "ar" ? "اضغط على زر تشغيل الكاميرا للمسح الفوري" : "Click 'Start Camera' to scan attendee QR codes"}
                    </p>
                    <p className="text-[11px] text-[#D4D0CD] mt-1">
                      {locale === "ar" ? "يدعم الكاميرا الخلفية لأجهزة الموبايل" : "Rear-camera prioritized on mobile devices"}
                    </p>
                  </div>
                )}

                {/* Laser scan line effect when active */}
                {isScanning && (
                  <div className="absolute inset-x-0 h-0.5 bg-[#BC9368] shadow-[0_0_12px_#BC9368] animate-bounce pointer-events-none" />
                )}
              </div>

              {/* Camera Error Banner */}
              {cameraError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs">
                  {cameraError}
                </div>
              )}

              {/* Camera Action Buttons */}
              <div className="flex justify-center gap-3">
                {!isScanning ? (
                  <Button onClick={startCamera} size="sm" className="gap-2">
                    <Camera className="w-4 h-4" />
                    {locale === "ar" ? "تشغيل الكاميرا" : "Start Camera"}
                  </Button>
                ) : (
                  <Button onClick={stopCamera} variant="outline" size="sm" className="gap-2">
                    <XCircle className="w-4 h-4" />
                    {locale === "ar" ? "إيقاف الكاميرا" : "Stop Camera"}
                  </Button>
                )}
              </div>

              {/* Fast code input fallback */}
              <div className="max-w-md mx-auto space-y-2 pt-2">
                <div className="flex gap-2">
                  <Input
                    data-scanner-input="true"
                    placeholder={locale === "ar" ? "رمز دخول يدوي أو مسح بجهاز USB/BT (مثال: ADMIT-A1B2)" : "Manual code or USB/BT scan (e.g. ADMIT-A1B2)..."}
                    value={manualTokenInput}
                    onChange={(e) => setManualTokenInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleScanSubmit(manualTokenInput)}
                    className="text-xs font-mono"
                  />
                  <Button
                    onClick={() => handleScanSubmit(manualTokenInput)}
                    disabled={!manualTokenInput.trim() || isProcessing}
                    size="sm"
                  >
                    {isProcessing ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      locale === "ar" ? "تحقق" : "Verify"
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Admission Result Card */}
          <div className="lg:col-span-5">
            {scanResult ? (
              <Card
                className={`p-6 border-2 transition-all ${
                  scanResult.status === "VALID_CHECKED_IN"
                    ? "border-emerald-500/80 bg-emerald-950/20"
                    : scanResult.status === "ALREADY_CHECKED_IN"
                    ? "border-amber-500/80 bg-amber-950/20"
                    : "border-rose-500/80 bg-rose-950/20"
                }`}
              >
                <div className="text-center space-y-4">
                  {scanResult.status === "VALID_CHECKED_IN" && (
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                  )}

                  {scanResult.status === "ALREADY_CHECKED_IN" && (
                    <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center mx-auto text-amber-400">
                      <AlertTriangle className="w-8 h-8" />
                    </div>
                  )}

                  {scanResult.status !== "VALID_CHECKED_IN" && scanResult.status !== "ALREADY_CHECKED_IN" && (
                    <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500 flex items-center justify-center mx-auto text-rose-400">
                      <XCircle className="w-8 h-8" />
                    </div>
                  )}

                  <div>
                    <h4
                      className={`text-lg font-extrabold ${
                        scanResult.status === "VALID_CHECKED_IN"
                          ? "text-emerald-400"
                          : scanResult.status === "ALREADY_CHECKED_IN"
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {scanResult.status === "VALID_CHECKED_IN"
                        ? locale === "ar" ? "تم قبول الدخول بنجاح" : "ADMISSION GRANTED"
                        : scanResult.status === "ALREADY_CHECKED_IN"
                        ? locale === "ar" ? "تم التحضير مسبقاً (مكرر)" : "ALREADY CHECKED IN"
                        : locale === "ar" ? "دخول مرفوض" : "ADMISSION REJECTED"}
                    </h4>
                    <p className="text-xs text-[#D4D0CD] mt-1">{scanResult.message}</p>
                  </div>

                  {/* Attendee Details when available */}
                  {scanResult.attendeeSummary && (
                    <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-start space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#ABA49D]">{locale === "ar" ? "اسم الحاضر:" : "Name:"}</span>
                        <span className="font-bold text-[#FFFFFF]">{scanResult.attendeeSummary.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#ABA49D]">{locale === "ar" ? "الفئة / النوع:" : "Tier:"}</span>
                        <span className="text-[#BC9368]">{scanResult.attendeeSummary.tierOrRole}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#ABA49D]">{locale === "ar" ? "رمز الدخول:" : "Code:"}</span>
                        <span className="font-mono text-[#D4D0CD]">{scanResult.attendeeSummary.displayCode}</span>
                      </div>
                      {scanResult.attendeeSummary.checkedInAt && (
                        <div className="flex justify-between">
                          <span className="text-[#ABA49D]">{locale === "ar" ? "وقت التحضير:" : "Time:"}</span>
                          <span className="text-[#D4D0CD]">
                            {new Date(scanResult.attendeeSummary.checkedInAt).toLocaleTimeString()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Phase 2: Gold Numbered Seat Badge & Gate Routing Alert */}
                  {scanResult.seatAssignment && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#BC9368]/20 via-[#BC9368]/10 to-transparent border border-[#BC9368]/50 text-start space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#BC9368] flex items-center gap-1.5">
                          <Armchair className="w-3.5 h-3.5" />
                          <span>{locale === "ar" ? "بيانات المقعد المخصص" : "Reserved Seat"}</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#BC9368]/20 text-[#E6CFA8] font-bold">
                          {scanResult.seatAssignment.category}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 text-center bg-[#1B1B1B]/60 rounded-lg border border-[#BC9368]/20">
                        <div>
                          <div className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "المنطقة" : "Section"}</div>
                          <div className="text-xs font-bold text-[#FFFFFF]">
                            {locale === "ar" ? scanResult.seatAssignment.sectionNameAr : scanResult.seatAssignment.sectionNameEn}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "الصف" : "Row"}</div>
                          <div className="text-xs font-bold text-[#BC9368]">{scanResult.seatAssignment.rowLabel}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "المقعد" : "Seat"}</div>
                          <div className="text-xs font-extrabold text-[#FFFFFF]">{scanResult.seatAssignment.seatNumber}</div>
                        </div>
                      </div>

                      {/* Gate Routing Alert if wrong gate */}
                      {!scanResult.seatAssignment.isGateMatched && scanResult.seatAssignment.assignedGateName && (
                        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px]">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          <span>
                            {locale === "ar"
                              ? `تنبيه: مقعد الحاضر مخصص للبوابة (${scanResult.seatAssignment.assignedGateName})`
                              : `Note: Seat is allocated to gate (${scanResult.seatAssignment.assignedGateName})`}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setScanResult(null);
                      setManualTokenInput("");
                    }}
                  >
                    {locale === "ar" ? "مسح الرمز التالي" : "Scan Next Attendee"}
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center text-xs text-[#ABA49D] h-full flex flex-col items-center justify-center">
                <Clock className="w-10 h-10 mb-2 opacity-40" />
                <p>{locale === "ar" ? "في انتظار المسح..." : "Waiting for scan..."}</p>
                <p className="text-[11px] mt-1 text-[#ABA49D]">
                  {locale === "ar" ? "تظهر نتيجة الفحص وبيانات التذكرة هنا فوراً" : "Admission card will display here instantly"}
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Manual Lookup & Check-In */}
      {activeMode === "manual" && (
        <Card className="p-6 space-y-4">
          <CardHeader className="p-0">
            <CardTitle>{locale === "ar" ? "البحث والتحضير اليدوي" : "Manual Attendee Lookup"}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder={locale === "ar" ? "ابحث بالاسم أو البريد أو رقم الجوال أو المرجع..." : "Search by name, email, phone or reference..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchAttendees()}
                className="text-xs"
              />
              <Button onClick={handleSearchAttendees} disabled={isSearching} size="sm">
                {isSearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : locale === "ar" ? "بحث" : "Search"}
              </Button>
            </div>

            {/* Results table */}
            <div className="overflow-x-auto border border-[#5A5759]/30 rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#1B1B1B] text-[#ABA49D] border-b border-[#5A5759]/30">
                  <tr>
                    <th className="p-3">{locale === "ar" ? "الاسم الكامل" : "Name"}</th>
                    <th className="p-3">{locale === "ar" ? "النوع" : "Type"}</th>
                    <th className="p-3">{locale === "ar" ? "المرجع" : "Ref"}</th>
                    <th className="p-3">{locale === "ar" ? "الحالة" : "Status"}</th>
                    <th className="p-3 text-end">{locale === "ar" ? "الإجراء" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5A5759]/20">
                  {attendeeResults.length > 0 ? (
                    attendeeResults.map((att) => (
                      <tr key={att.id} className="hover:bg-[#1B1B1B]/50">
                        <td className="p-3 font-semibold text-[#FFFFFF]">{att.name}</td>
                        <td className="p-3 text-[#BC9368]">{att.detail}</td>
                        <td className="p-3 font-mono text-[11px] text-[#D4D0CD]">{att.reference}</td>
                        <td className="p-3">
                          <Badge variant={att.isCheckedIn ? "success" : "neutral"}>
                            {att.isCheckedIn
                              ? locale === "ar" ? "تم التحضير" : "Checked In"
                              : locale === "ar" ? "لم يحضر بعد" : "Pending"}
                          </Badge>
                        </td>
                        <td className="p-3 text-end">
                          <Button
                            size="sm"
                            disabled={att.isCheckedIn || isProcessing}
                            onClick={() => handleManualCheckIn(att)}
                            variant={att.isCheckedIn ? "outline" : "primary"}
                          >
                            {att.isCheckedIn
                              ? locale === "ar" ? "محضر" : "Done"
                              : locale === "ar" ? "تحضير يدوي" : "Check In"}
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[#ABA49D]">
                        {locale === "ar" ? "لا توجد نتائج بحث مطابقة" : "No attendees found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mode 3: Live Attendance Dashboard & Feed */}
      {activeMode === "dashboard" && (
        <div className="space-y-6">
          {/* Key Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 bg-[#252322] border-[#5A5759]/30">
              <span className="text-[11px] text-[#ABA49D] block">{locale === "ar" ? "إجمالي المؤهلين" : "Total Eligible"}</span>
              <span className="text-2xl font-bold text-[#FFFFFF] mt-1 block">
                {metrics?.totalEligible ?? "-"}
              </span>
            </Card>

            <Card className="p-4 bg-[#252322] border-emerald-500/30">
              <span className="text-[11px] text-emerald-400 block">{locale === "ar" ? "تم تحضيرهم" : "Checked In"}</span>
              <span className="text-2xl font-bold text-emerald-400 mt-1 block">
                {metrics?.checkedIn ?? "-"}
              </span>
            </Card>

            <Card className="p-4 bg-[#252322] border-[#5A5759]/30">
              <span className="text-[11px] text-[#ABA49D] block">{locale === "ar" ? "المتبقي" : "Remaining"}</span>
              <span className="text-2xl font-bold text-[#D4D0CD] mt-1 block">
                {metrics?.notCheckedIn ?? "-"}
              </span>
            </Card>

            <Card className="p-4 bg-[#252322] border-[#BC9368]/30">
              <span className="text-[11px] text-[#BC9368] block">{locale === "ar" ? "نسبة الحضور" : "Attendance Rate"}</span>
              <span className="text-2xl font-bold text-[#BC9368] mt-1 block">
                {metrics ? `${metrics.checkInRate}%` : "-"}
              </span>
            </Card>
          </div>

          {/* Per-Gate Live Telemetry Breakdown */}
          {metrics?.gateBreakdown && metrics.gateBreakdown.length > 0 && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold">
                  {locale === "ar" ? "توزيع الحضور حسب البوابات" : "Live Gate Throughput Breakdown"}
                </CardTitle>
                <Badge variant="neutral">
                  {metrics.activeGatesCount || metrics.gateBreakdown.length}{" "}
                  {locale === "ar" ? "بوابات" : "Gates"}
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {metrics.gateBreakdown.map((gb: any) => (
                  <div
                    key={gb.id}
                    className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#FFFFFF]">{gb.name}</span>
                      <span className="text-xs font-mono font-bold text-[#BC9368]">
                        {gb.percentage}%
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-xl font-extrabold text-[#FFFFFF]">{gb.count}</span>
                        <span className="text-[11px] text-[#ABA49D]">
                          {locale === "ar" ? "حاضر" : "admitted"}
                        </span>
                      </div>
                      <div className="w-full bg-[#252322] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[#BC9368] h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, gb.percentage)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Real-time Activity Feed */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold">
                {locale === "ar" ? "سجل التحضير المباشر" : "Live Scan Activity Feed"}
              </CardTitle>
              <Button size="sm" variant="outline" onClick={loadDashboard} disabled={isLoadingDashboard}>
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDashboard ? "animate-spin" : ""}`} />
              </Button>
            </div>

            <div className="overflow-x-auto border border-[#5A5759]/30 rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#1B1B1B] text-[#ABA49D] border-b border-[#5A5759]/30">
                  <tr>
                    <th className="p-3">{locale === "ar" ? "الحاضر" : "Attendee"}</th>
                    <th className="p-3">{locale === "ar" ? "النوع" : "Type"}</th>
                    <th className="p-3">{locale === "ar" ? "البوابة" : "Gate"}</th>
                    <th className="p-3">{locale === "ar" ? "الوقت" : "Timestamp"}</th>
                    <th className="p-3 text-end">{locale === "ar" ? "الحالة" : "Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5A5759]/20">
                  {feed.length > 0 ? (
                    feed.map((item) => (
                      <tr key={item.id} className="hover:bg-[#1B1B1B]/50">
                        <td className="p-3 font-semibold text-[#FFFFFF]">{item.attendeeName}</td>
                        <td className="p-3 text-[#BC9368]">{item.detail}</td>
                        <td className="p-3 text-[#D4D0CD]">{item.gateName}</td>
                        <td className="p-3 text-[#ABA49D] font-mono">
                          {new Date(item.checkedInAt).toLocaleTimeString()}
                        </td>
                        <td className="p-3 text-end">
                          <Badge variant={item.isReversed ? "neutral" : "success"}>
                            {item.isReversed
                              ? locale === "ar" ? "ملغى" : "Reversed"
                              : locale === "ar" ? "دخول سليم" : "Valid"}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[#ABA49D]">
                        {locale === "ar" ? "لا توجد عمليات تحضير حتى الآن" : "No scans recorded yet"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
