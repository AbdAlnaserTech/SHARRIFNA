"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Flame,
  Clock,
  Award,
  Check,
  RotateCcw,
  Download,
  Share2,
  ChefHat,
  UtensilsCrossed,
  SlidersHorizontal,
} from "lucide-react";
import {
  DOUGH_OPTIONS,
  SAUCE_OPTIONS,
  TOPPING_OPTIONS,
  SLICE_CUT_OPTIONS,
  LITTLE_CHEF_PALETTE,
  getOrdersForDifficulty,
  scorePizzaOrder,
  renderSignaturePizzaCanvasPng,
  renderChefCertificateCanvasPng,
  sanitizeChefText,
  type ChallengeDifficulty,
  type ChefChallengeSummary,
  type DoughKey,
  type SauceKey,
  type SliceCutOption,
  type ToppingKey,
  type SignaturePizzaDesign,
} from "./littleChefModel";

interface PizzaSvgPlateProps {
  dough: DoughKey;
  sauce: SauceKey;
  toppings: readonly ToppingKey[];
  slices: SliceCutOption;
  baked?: boolean;
  className?: string;
}

const TOPPING_POINTS: ReadonlyArray<{ x: number; y: number; rot: number }> = [
  { x: 112, y: 100, rot: -18 },
  { x: 184, y: 96, rot: 22 },
  { x: 148, y: 144, rot: 10 },
  { x: 96, y: 158, rot: -32 },
  { x: 204, y: 158, rot: 40 },
  { x: 132, y: 202, rot: -12 },
  { x: 178, y: 204, rot: 28 },
];

export function PizzaSvgPlate({
  dough,
  sauce,
  toppings,
  slices,
  baked = false,
  className = "",
}: PizzaSvgPlateProps) {
  const doughSpec = DOUGH_OPTIONS.find((item) => item.key === dough) ?? {
    key: "classic" as DoughKey,
    labelAr: "عجينة نابولية كلاسيكية",
    labelEn: "Classic Neapolitan",
    crustColor: "#D9A86C",
    rimWidth: 16,
  };
  const sauceSpec = SAUCE_OPTIONS.find((item) => item.key === sauce) ?? {
    key: "tomato" as SauceKey,
    labelAr: "صلصة طماطم طازجة",
    labelEn: "Fresh Tomato Sauce",
    fillColor: "#C83424",
  };

  return (
    <svg
      viewBox="0 0 300 300"
      className={className}
      role="img"
      aria-label="Custom pizza preview"
    >
      {/* Wooden peel */}
      <circle cx="150" cy="150" r="142" fill={LITTLE_CHEF_PALETTE.warmKraft} />
      <circle
        cx="150"
        cy="150"
        r="134"
        fill="none"
        stroke={LITTLE_CHEF_PALETTE.naturalWood}
        strokeWidth="2.5"
        strokeDasharray="6 6"
        opacity="0.55"
      />
      {/* Dough crust */}
      <circle
        cx="150"
        cy="150"
        r="116"
        fill={baked ? "#C98D49" : doughSpec.crustColor}
        stroke={baked ? "#8D5122" : "#B57E43"}
        strokeWidth="3"
      />
      {/* Sauce base */}
      <circle
        cx="150"
        cy="150"
        r={116 - doughSpec.rimWidth}
        fill={sauceSpec.fillColor}
        opacity={baked ? 0.94 : 0.98}
      />
      {/* Light cheese shimmer when mozzarella selected */}
      {toppings.includes("mozzarella") && (
        <circle
          cx="150"
          cy="150"
          r={102 - doughSpec.rimWidth}
          fill={baked ? "#F9DF8C" : "#FFF6D8"}
          opacity={baked ? 0.62 : 0.45}
        />
      )}
      {/* Toppings */}
      {toppings.map((key, tIdx) => {
        const subset = TOPPING_POINTS.filter((_, pIdx) => (pIdx + tIdx) % 2 === 0);
        return (
          <g key={key}>
            {subset.map((pt, i) => {
              const offsetAngle = (tIdx * 1.1) + i * 0.7;
              const cx = pt.x + Math.cos(offsetAngle) * 14;
              const cy = pt.y + Math.sin(offsetAngle) * 14;
              switch (key) {
                case "mozzarella":
                  return (
                    <ellipse
                      key={`${key}-${i}`}
                      cx={cx}
                      cy={cy}
                      rx="14"
                      ry="11"
                      transform={`rotate(${pt.rot} ${cx} ${cy})`}
                      fill={baked ? "#F9E29A" : "#FFFDF0"}
                      opacity="0.92"
                    />
                  );
                case "basil":
                  return (
                    <ellipse
                      key={`${key}-${i}`}
                      cx={cx}
                      cy={cy}
                      rx="13"
                      ry="6.5"
                      transform={`rotate(${pt.rot + 25} ${cx} ${cy})`}
                      fill="#246B43"
                      stroke="#184A2E"
                      strokeWidth="1"
                    />
                  );
                case "mushroom":
                  return (
                    <g key={`${key}-${i}`} transform={`translate(${cx} ${cy}) rotate(${pt.rot})`}>
                      <path d="M-11 2 A11 10 0 0 1 11 2 Z" fill="#C9B29B" stroke="#7A5E49" strokeWidth="1.2" />
                      <rect x="-4" y="2" width="8" height="9" rx="2" fill="#B59980" />
                    </g>
                  );
                case "olive":
                  return (
                    <g key={`${key}-${i}`}>
                      <circle cx={cx} cy={cy} r="8.5" fill="#2E2623" />
                      <circle cx={cx} cy={cy} r="3.2" fill={sauceSpec.fillColor} />
                    </g>
                  );
                case "corn":
                  return (
                    <g key={`${key}-${i}`}>
                      <circle cx={cx - 4} cy={cy} r="4.2" fill="#F5C451" />
                      <circle cx={cx + 5} cy={cy - 3} r="3.8" fill="#FFD86B" />
                      <circle cx={cx + 2} cy={cy + 5} r="3.9" fill="#EBB038" />
                    </g>
                  );
                case "pepper":
                  return (
                    <circle
                      key={`${key}-${i}`}
                      cx={cx}
                      cy={cy}
                      r="9"
                      fill="none"
                      stroke={i % 2 === 0 ? "#E04E2A" : "#F5C451"}
                      strokeWidth="3.5"
                    />
                  );
                case "tomato":
                  return (
                    <g key={`${key}-${i}`}>
                      <circle cx={cx} cy={cy} r="9.5" fill="#D93628" />
                      <circle cx={cx - 2.5} cy={cy - 2.5} r="2.2" fill="#FF9A8B" opacity="0.7" />
                    </g>
                  );
                default:
                  return null;
              }
            })}
          </g>
        );
      })}
      {/* Slice lines */}
      {Array.from({ length: slices / 2 }).map((_, idx) => {
        const angle = (idx * Math.PI) / (slices / 2);
        return (
          <line
            key={`cut-${idx}`}
            x1={150 - Math.cos(angle) * 112}
            y1={150 - Math.sin(angle) * 112}
            x2={150 + Math.cos(angle) * 112}
            y2={150 + Math.sin(angle) * 112}
            stroke="rgba(47, 29, 18, 0.25)"
            strokeWidth="1.6"
          />
        );
      })}
      {/* Baked steam curls */}
      {baked && (
        <g fill="none" stroke="#FFF3DC" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
          <path d="M118 52 C110 38, 126 28, 118 14" />
          <path d="M150 46 C142 32, 158 22, 150 8" />
          <path d="M182 52 C174 38, 190 28, 182 14" />
        </g>
      )}
    </svg>
  );
}

interface PizzaRestaurantChallengeProps {
  isAr: boolean;
  defaultDurationSeconds: number;
  onScoreUpdate: (summary: ChefChallengeSummary) => void;
}

export function PizzaRestaurantChallenge({
  isAr,
  defaultDurationSeconds,
  onScoreUpdate,
}: PizzaRestaurantChallengeProps) {
  const [difficulty, setDifficulty] = useState<ChallengeDifficulty>("easy");
  const [calmMode, setCalmMode] = useState(false);
  const [phase, setPhase] = useState<"idle" | "playing" | "baking" | "served" | "done">("idle");
  const [orderIndex, setOrderIndex] = useState(0);
  const [placedToppings, setPlacedToppings] = useState<ToppingKey[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(defaultDurationSeconds);
  const [orderStartedAt, setOrderStartedAt] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [totalAccuracySum, setTotalAccuracySum] = useState(0);
  const [ordersCompleted, setOrdersCompleted] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    points: number;
    accuracyPercent: number;
    isPerfect: boolean;
    speedBonus: number;
  } | null>(null);

  const orders = useMemo(() => getOrdersForDifficulty(difficulty), [difficulty]);
  const activeOrder = orders[orderIndex % orders.length];

  useEffect(() => {
    setSecondsLeft(defaultDurationSeconds);
  }, [defaultDurationSeconds]);

  useEffect(() => {
    if (phase !== "playing" || calmMode) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase("done");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, calmMode]);

  useEffect(() => {
    if (phase === "done") {
      const avgAccuracy =
        ordersCompleted > 0 ? Math.round(totalAccuracySum / ordersCompleted) : 0;
      onScoreUpdate({
        played: true,
        score: totalPoints,
        accuracyPercent: avgAccuracy,
        ordersCompleted,
        difficulty,
        calmMode,
      });
    }
  }, [phase, totalPoints, totalAccuracySum, ordersCompleted, difficulty, calmMode, onScoreUpdate]);

  const startGame = () => {
    setOrderIndex(0);
    setPlacedToppings([]);
    setTotalPoints(0);
    setTotalAccuracySum(0);
    setOrdersCompleted(0);
    setLastFeedback(null);
    setSecondsLeft(defaultDurationSeconds);
    setOrderStartedAt(Date.now());
    setPhase("playing");
  };

  const toggleTopping = (key: ToppingKey) => {
    if (phase !== "playing") return;
    setPlacedToppings((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const handleBakeAndServe = () => {
    if (phase !== "playing" || !activeOrder) return;
    const elapsedSeconds = Math.max(1, (Date.now() - orderStartedAt) / 1000);
    const result = scorePizzaOrder({
      order: activeOrder,
      placedToppings,
      elapsedSeconds,
      durationSeconds: defaultDurationSeconds,
      difficulty,
      calmMode,
    });
    setPhase("baking");
    window.setTimeout(() => {
      const nextPoints = totalPoints + result.points;
      const nextAccSum = totalAccuracySum + result.accuracyPercent;
      const nextCompleted = ordersCompleted + 1;
      setTotalPoints(nextPoints);
      setTotalAccuracySum(nextAccSum);
      setOrdersCompleted(nextCompleted);
      setLastFeedback({
        points: result.points,
        accuracyPercent: result.accuracyPercent,
        isPerfect: result.isPerfect,
        speedBonus: result.speedBonus,
      });
      setPhase("served");
    }, 850);
  };

  const handleNextOrder = () => {
    if (orderIndex + 1 >= orders.length) {
      setPhase("done");
      return;
    }
    setOrderIndex((prev) => prev + 1);
    setPlacedToppings([]);
    setLastFeedback(null);
    setOrderStartedAt(Date.now());
    setPhase("playing");
  };

  return (
    <div
      data-testid="pizza-restaurant-challenge"
      className="rounded-3xl border border-[#996039]/25 bg-[#FBF1DE] p-5 shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#996039]/30 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[#D93628] text-white flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-base font-black text-[#2F1D12]">
              {isAr ? "تحدي مطعم البيتزا" : "Pizza Restaurant Challenge"}
            </h4>
            <p className="text-[11px] font-medium text-[#6B4E38]">
              {isAr
                ? "نشاط اختياري — احصل على نقاط حقيقية حسب الدقة والسرعة"
                : "Optional game — scored strictly by accuracy and speed"}
            </p>
          </div>
        </div>
        {!calmMode && phase === "playing" && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2F1D12] px-3 py-1 text-xs font-bold text-[#F5C451] tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{secondsLeft}s</span>
          </div>
        )}
      </div>

      {/* Mode & Difficulty selector */}
      {(phase === "idle" || phase === "done") && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { key: "easy", ar: "سهل", en: "Easy" },
                { key: "medium", ar: "متوسط", en: "Medium" },
                { key: "hard", ar: "سريع", en: "Fast Chef" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDifficulty(opt.key)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  difficulty === opt.key
                    ? "border-[#D93628] bg-[#D93628] text-white"
                    : "border-[#996039]/25 bg-white text-[#2F1D12] hover:bg-[#FFF3DC]"
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between gap-2 rounded-xl border border-[#246B43]/25 bg-white/80 px-3 py-2 text-xs font-semibold text-[#2F1D12]">
            <span>{isAr ? "وضع هادئ بدون عداد وقت" : "Calm mode (no timer)"}</span>
            <input
              type="checkbox"
              checked={calmMode}
              onChange={(e) => setCalmMode(e.target.checked)}
              className="h-4 w-4 accent-[#246B43]"
            />
          </label>
        </div>
      )}

      {phase === "idle" && (
        <button
          type="button"
          onClick={startGame}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#246B43] px-4 py-3 text-sm font-black text-white shadow hover:bg-[#1D5736] transition"
        >
          <UtensilsCrossed className="w-4 h-4" />
          {isAr ? "ابدأ خدمة الطلبات" : "Start Taking Orders"}
        </button>
      )}

      {(phase === "playing" || phase === "baking" || phase === "served") && activeOrder && (
        <div className="mt-4 space-y-4">
          {/* Incoming Order Ticket */}
          <div className="rounded-2xl border-2 border-dashed border-[#D93628]/40 bg-white px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#6B4E38]">
              <span>
                {isAr
                  ? `طلب الطاولة #${activeOrder.tableNumber}`
                  : `Table #${activeOrder.tableNumber} Ticket`}
              </span>
              <span className="tabular-nums">
                {orderIndex + 1} / {orders.length}
              </span>
            </div>
            <p className="mt-1 text-sm font-black text-[#2F1D12]">
              {isAr ? activeOrder.titleAr : activeOrder.titleEn}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeOrder.requiredToppings.map((key) => {
                const top = TOPPING_OPTIONS.find((item) => item.key === key);
                const placed = placedToppings.includes(key);
                return (
                  <span
                    key={key}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      placed
                        ? "bg-[#246B43] text-white"
                        : "bg-[#FFF3DC] text-[#6B4E38] border border-[#996039]/25"
                    }`}
                  >
                    {placed && <Check className="w-3 h-3" />}
                    {top ? (isAr ? top.labelAr : top.labelEn) : key}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative mx-auto w-52 h-52">
            <PizzaSvgPlate
              dough="classic"
              sauce="tomato"
              toppings={placedToppings}
              slices={6}
              baked={phase === "served"}
              className={`w-full h-full transition-transform duration-500 ${
                phase === "baking" ? "scale-90 opacity-75 animate-pulse" : "scale-100"
              }`}
            />
            {phase === "baking" && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-[#7A3422]/75 text-white text-xs font-black">
                {isAr ? "جارٍ الخبز في الفرن..." : "Baking in wood oven..."}
              </div>
            )}
          </div>

          {phase === "playing" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TOPPING_OPTIONS.map((opt) => {
                  const selected = placedToppings.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => toggleTopping(opt.key)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                        selected
                          ? "border-[#246B43] bg-[#246B43] text-white shadow-sm"
                          : "border-[#996039]/25 bg-white text-[#2F1D12] hover:bg-[#FFF3DC]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: opt.swatchColor }}
                      />
                      <span>{isAr ? opt.labelAr : opt.labelEn}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleBakeAndServe}
                  className="flex-1 rounded-2xl bg-[#D93628] px-4 py-2.5 text-sm font-black text-white shadow hover:bg-[#B82A1E] transition"
                >
                  {isAr ? "اخبز وقدّم الطلب" : "Bake & Serve"}
                </button>
                <button
                  type="button"
                  onClick={() => setPhase("done")}
                  className="rounded-2xl border border-[#996039]/30 bg-white px-3 py-2.5 text-xs font-bold text-[#6B4E38]"
                >
                  {isAr ? "إنهاء" : "Finish"}
                </button>
              </div>
            </>
          )}

          {phase === "served" && lastFeedback && (
            <div className="rounded-2xl border border-[#246B43]/30 bg-white p-4 text-center space-y-2">
              <p className="text-sm font-black text-[#246B43]">
                {lastFeedback.isPerfect
                  ? isAr
                    ? "طلب مثالي! وصل في علبة التوصيل"
                    : "Perfect Order! Boxed & Ready"
                  : isAr
                    ? "تم تسليم الطلب"
                    : "Order Delivered"}
              </p>
              <p className="text-xs font-bold text-[#2F1D12] tabular-nums">
                {isAr
                  ? `+${lastFeedback.points} نقطة · دقة ${lastFeedback.accuracyPercent}%`
                  : `+${lastFeedback.points} pts · ${lastFeedback.accuracyPercent}% accuracy`}
                {lastFeedback.speedBonus > 0
                  ? isAr
                    ? ` · مكافأة سرعة +${lastFeedback.speedBonus}`
                    : ` · Speed bonus +${lastFeedback.speedBonus}`
                  : ""}
              </p>
              <button
                type="button"
                onClick={handleNextOrder}
                className="w-full rounded-xl bg-[#246B43] px-4 py-2.5 text-xs font-black text-white"
              >
                {orderIndex + 1 >= orders.length
                  ? isAr
                    ? "عرض النتيجة النهائية"
                    : "View Final Score"
                  : isAr
                    ? "الطلب التالي"
                    : "Next Order"}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === "done" && (
        <div className="mt-4 rounded-2xl border border-[#F5C451] bg-white p-4 text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-full bg-[#F5C451]/30 text-[#996039] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <p className="text-base font-black text-[#2F1D12] tabular-nums">
            {isAr ? `${totalPoints} نقطة إجمالية` : `${totalPoints} Total Points`}
          </p>
          <p className="text-xs font-semibold text-[#6B4E38] tabular-nums">
            {isAr
              ? `طلبات مكتملة: ${ordersCompleted} · متوسط الدقة: ${
                  ordersCompleted > 0 ? Math.round(totalAccuracySum / ordersCompleted) : 0
                }%`
              : `Orders served: ${ordersCompleted} · Avg accuracy: ${
                  ordersCompleted > 0 ? Math.round(totalAccuracySum / ordersCompleted) : 0
                }%`}
          </p>
          <button
            type="button"
            onClick={startGame}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#D93628] px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isAr ? "العب من جديد" : "Play Again"}
          </button>
        </div>
      )}
    </div>
  );
}

interface MySignaturePizzaBuilderProps {
  isAr: boolean;
  restaurantName: string;
  onPizzaNameChange: (name: string) => void;
}

export function MySignaturePizzaBuilder({
  isAr,
  restaurantName,
  onPizzaNameChange,
}: MySignaturePizzaBuilderProps) {
  const [design, setDesign] = useState<SignaturePizzaDesign>({
    dough: "classic",
    sauce: "tomato",
    toppings: ["mozzarella", "basil", "tomato"],
    slices: 6,
    pizzaName: isAr ? "مارغريتا العائلة" : "Family Margherita",
    chefName: "",
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const toggleTopping = (key: ToppingKey) => {
    setDesign((prev) => ({
      ...prev,
      toppings: prev.toppings.includes(key)
        ? prev.toppings.filter((item) => item !== key)
        : [...prev.toppings, key],
    }));
  };

  const handleExport = () => {
    const dataUrl = renderSignaturePizzaCanvasPng(
      design,
      isAr ? "ar" : "en",
      restaurantName,
    );
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "my-signature-pizza.png";
    link.click();
    setStatusMessage(isAr ? "تم حفظ بطاقة البيتزا الخاصة بك" : "Signature pizza card downloaded");
    window.setTimeout(() => setStatusMessage(null), 2600);
  };

  return (
    <div
      data-testid="signature-pizza-builder"
      className="rounded-3xl border border-[#246B43]/25 bg-white p-5 shadow-md space-y-4"
    >
      <div className="flex items-center gap-2 border-b border-dashed border-[#996039]/25 pb-3">
        <div className="w-9 h-9 rounded-full bg-[#246B43] text-white flex items-center justify-center">
          <SlidersHorizontal className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-base font-black text-[#2F1D12]">
            {isAr ? "اصنع بيتزتك الخاصة" : "My Signature Pizza"}
          </h4>
          <p className="text-[11px] font-medium text-[#6B4E38]">
            {isAr
              ? "اختر العجينة والصلصة والإضافات وحمّل بطاقتك"
              : "Pick dough, sauce, toppings, and download your card"}
          </p>
        </div>
      </div>

      <div className="mx-auto w-52 h-52">
        <PizzaSvgPlate
          dough={design.dough}
          sauce={design.sauce}
          toppings={design.toppings}
          slices={design.slices}
          baked
          className="w-full h-full"
        />
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <p className="font-bold text-[#6B4E38] mb-1.5">{isAr ? "نوع العجينة" : "Dough"}</p>
          <div className="grid grid-cols-3 gap-1.5">
            {DOUGH_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDesign((prev) => ({ ...prev, dough: opt.key }))}
                className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                  design.dough === opt.key
                    ? "border-[#996039] bg-[#996039] text-white"
                    : "border-[#996039]/25 bg-[#FFF3DC]/60 text-[#2F1D12]"
                }`}
              >
                {isAr ? opt.labelAr : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-bold text-[#6B4E38] mb-1.5">{isAr ? "الصلصة" : "Sauce"}</p>
          <div className="grid grid-cols-3 gap-1.5">
            {SAUCE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDesign((prev) => ({ ...prev, sauce: opt.key }))}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                  design.sauce === opt.key
                    ? "border-[#D93628] bg-[#D93628] text-white"
                    : "border-[#996039]/25 bg-[#FFF3DC]/60 text-[#2F1D12]"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: opt.fillColor }}
                />
                <span className="truncate">{isAr ? opt.labelAr : opt.labelEn}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-bold text-[#6B4E38] mb-1.5">{isAr ? "الإضافات" : "Toppings"}</p>
          <div className="flex flex-wrap gap-1.5">
            {TOPPING_OPTIONS.map((opt) => {
              const active = design.toppings.includes(opt.key);
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => toggleTopping(opt.key)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? "border-[#246B43] bg-[#246B43] text-white"
                      : "border-[#996039]/25 bg-white text-[#2F1D12]"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full border border-black/20"
                    style={{ backgroundColor: opt.swatchColor }}
                  />
                  {isAr ? opt.labelAr : opt.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {SLICE_CUT_OPTIONS.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setDesign((prev) => ({ ...prev, slices: count }))}
              className={`rounded-xl border px-2 py-1.5 text-[11px] font-bold ${
                design.slices === count
                  ? "border-[#2F1D12] bg-[#2F1D12] text-[#F5C451]"
                  : "border-[#996039]/25 bg-white text-[#2F1D12]"
              }`}
            >
              {isAr ? `${count} شرائح` : `${count} slices`}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={design.pizzaName}
            onChange={(e) => {
              const next = sanitizeChefText(e.target.value, 48);
              setDesign((prev) => ({ ...prev, pizzaName: e.target.value }));
              onPizzaNameChange(next);
            }}
            placeholder={isAr ? "اسم البيتزا" : "Pizza name"}
            className="w-full rounded-xl border border-[#996039]/30 bg-[#FFF3DC]/40 px-3 py-2 text-xs font-semibold text-[#2F1D12] outline-none focus:border-[#D93628]"
          />
          <input
            type="text"
            value={design.chefName}
            onChange={(e) => setDesign((prev) => ({ ...prev, chefName: e.target.value }))}
            placeholder={isAr ? "اسم الشيف (اختياري)" : "Chef name (optional)"}
            className="w-full rounded-xl border border-[#996039]/30 bg-[#FFF3DC]/40 px-3 py-2 text-xs font-semibold text-[#2F1D12] outline-none focus:border-[#D93628]"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleExport}
        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#996039] px-4 py-2.5 text-xs font-black text-white shadow hover:bg-[#7F4D2C] transition"
      >
        <Download className="w-4 h-4" />
        {isAr ? "تحميل بطاقة البيتزا (PNG)" : "Download Pizza Card (PNG)"}
      </button>
      {statusMessage && (
        <p className="text-center text-[11px] font-bold text-[#246B43]">{statusMessage}</p>
      )}
    </div>
  );
}

interface ChefCertificateCardProps {
  isAr: boolean;
  defaultGuestName: string;
  restaurantName: string;
  occasionTitle: string;
  signaturePizzaName: string;
  challengeSummary: ChefChallengeSummary | null;
  dateLabel: string;
}

export function ChefCertificateCard({
  isAr,
  defaultGuestName,
  restaurantName,
  occasionTitle,
  signaturePizzaName,
  challengeSummary,
  dateLabel,
}: ChefCertificateCardProps) {
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (defaultGuestName && !guestName) {
      setGuestName(defaultGuestName);
    }
  }, [defaultGuestName, guestName]);

  const generatePng = () =>
    renderChefCertificateCanvasPng({
      guestName,
      restaurantName,
      occasionTitle,
      signaturePizzaName,
      challengeSummary,
      dateLabel,
      locale: isAr ? "ar" : "en",
    });

  const handleDownload = () => {
    const dataUrl = generatePng();
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "little-chef-certificate.png";
    link.click();
    setNotice(isAr ? "تم تنزيل شهادة الشيف" : "Chef certificate downloaded");
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleShare = async () => {
    const text = isAr
      ? `شهادة شيف بيتزا من ${restaurantName}${signaturePizzaName ? ` — ${signaturePizzaName}` : ""}`
      : `Junior Pizza Chef certificate from ${restaurantName}${signaturePizzaName ? ` — ${signaturePizzaName}` : ""}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: restaurantName, text });
        return;
      }
      await navigator.clipboard?.writeText(text);
      setNotice(isAr ? "تم نسخ نص الشهادة للمشاركة" : "Certificate text copied");
      window.setTimeout(() => setNotice(null), 2600);
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <div
      data-testid="chef-certificate-card"
      className="rounded-3xl border-2 border-[#246B43] bg-[#FBF1DE] p-5 shadow-md space-y-4"
    >
      <div className="rounded-2xl border border-[#F5C451] bg-white p-4 text-center relative overflow-hidden">
        <div className="mx-auto w-11 h-11 rounded-full bg-[#FFF3DC] border border-[#996039]/30 flex items-center justify-center text-[#D93628]">
          <ChefHat className="w-6 h-6" />
        </div>
        <p className="mt-2 text-[11px] font-bold text-[#246B43] tracking-wide">
          {restaurantName}
        </p>
        <h4 className="mt-1 text-lg font-black text-[#D93628]">
          {isAr ? "شهادة شيف بيتزا معتمد" : "Certified Junior Pizza Chef"}
        </h4>
        <p className="mt-1 text-xs text-[#6B4E38]">
          {sanitizeChefText(guestName, 44) || (isAr ? "ضيفنا الشيف المبدع" : "Valued Guest Chef")}
        </p>
        {signaturePizzaName && (
          <p className="mt-1 text-[11px] font-bold text-[#996039]">
            {isAr ? `الوصفة الخاصة: ${signaturePizzaName}` : `Signature: ${signaturePizzaName}`}
          </p>
        )}
        {challengeSummary?.played && (
          <p className="mt-1 inline-block rounded-full bg-[#246B43]/10 px-3 py-0.5 text-[11px] font-bold text-[#246B43] tabular-nums">
            {isAr
              ? `نتيجة التحدي: ${challengeSummary.score} نقطة · دقة ${challengeSummary.accuracyPercent}%`
              : `Score: ${challengeSummary.score} pts · ${challengeSummary.accuracyPercent}%`}
          </p>
        )}
        <div
          aria-hidden="true"
          className="mt-3 mx-auto inline-flex items-center justify-center rounded-full border-2 border-[#F5C451] bg-[#D93628] px-3 py-1 text-[10px] font-black text-white shadow-sm"
        >
          {isAr ? "ختم الطماطم المعتمد" : "TOMATO SEAL"}
        </div>
      </div>

      <input
        type="text"
        value={guestName}
        onChange={(e) => setGuestName(e.target.value)}
        placeholder={isAr ? "اكتب الاسم على الشهادة (اختياري)" : "Name on certificate (optional)"}
        className="w-full rounded-xl border border-[#996039]/30 bg-white px-3 py-2 text-xs font-semibold text-[#2F1D12] outline-none focus:border-[#246B43]"
      />
      <p className="text-[10px] text-[#6B4E38]">
        {isAr
          ? "تُنشأ الشهادة محلياً داخل جهازك دون جمع أي بيانات شخصية للأطفال."
          : "Generated locally on your device without collecting child data."}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#246B43] px-3 py-2.5 text-xs font-black text-white"
        >
          <Download className="w-3.5 h-3.5" />
          {isAr ? "تنزيل الشهادة" : "Download PNG"}
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D93628] bg-white px-3 py-2.5 text-xs font-black text-[#D93628]"
        >
          <Share2 className="w-3.5 h-3.5" />
          {isAr ? "مشاركة" : "Share"}
        </button>
      </div>
      {notice && <p className="text-center text-[11px] font-bold text-[#246B43]">{notice}</p>}
    </div>
  );
}
