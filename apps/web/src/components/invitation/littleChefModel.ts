export const LITTLE_CHEF_PALETTE = {
  tomatoRed: "#D93628",
  basilGreen: "#246B43",
  cheeseYellow: "#F5C451",
  cream: "#FFF3DC",
  naturalWood: "#996039",
  espresso: "#2F1D12",
  warmKraft: "#C99B6B",
  kraftDark: "#A67748",
  parchment: "#FBF1DE",
  ovenBrick: "#7A3422",
  inkMuted: "#6B4E38",
} as const;

export const LITTLE_CHEF_MEDIA = {
  pizzeria: "/images/templates/little-chef-pizza-party/01-pizzeria.webp",
  workshop: "/images/templates/little-chef-pizza-party/02-workshop.webp",
  dough: "/images/templates/little-chef-pizza-party/03-dough.webp",
  ingredients: "/images/templates/little-chef-pizza-party/04-ingredients.webp",
  oven: "/images/templates/little-chef-pizza-party/05-oven.webp",
  pizza: "/images/templates/little-chef-pizza-party/06-pizza.webp",
  chefKit: "/images/templates/little-chef-pizza-party/07-chef-kit.webp",
  restaurant: "/images/templates/little-chef-pizza-party/08-restaurant.webp",
  video: "/images/templates/little-chef-pizza-party/intro.mp4",
} as const;

export type ChefMenuPageKey =
  | "cover"
  | "invite"
  | "chef"
  | "kitchen"
  | "details"
  | "rsvp";

export const CHEF_MENU_PAGES: ReadonlyArray<{
  key: ChefMenuPageKey;
  numberLabel: string;
  labelAr: string;
  labelEn: string;
}> = [
  { key: "cover", numberLabel: "00", labelAr: "الغلاف", labelEn: "Cover" },
  { key: "invite", numberLabel: "01", labelAr: "رسالة الدعوة", labelEn: "Invitation" },
  { key: "chef", numberLabel: "02", labelAr: "الشيف والورشة", labelEn: "Little Chef" },
  { key: "kitchen", numberLabel: "03", labelAr: "تحدي المطبخ", labelEn: "Kitchen Lab" },
  { key: "details", numberLabel: "04", labelAr: "الموعد والموقع", labelEn: "When & Where" },
  { key: "rsvp", numberLabel: "05", labelAr: "حجز الطاولة", labelEn: "Reserve Table" },
];

export type DoughKey = "classic" | "thin" | "stuffed";
export type SauceKey = "tomato" | "white" | "pesto";
export type SliceCutOption = 4 | 6 | 8;
export type ToppingKey =
  | "mozzarella"
  | "basil"
  | "mushroom"
  | "olive"
  | "corn"
  | "pepper"
  | "tomato";

export type ChallengeDifficulty = "easy" | "medium" | "hard";

export interface DoughOption {
  key: DoughKey;
  labelAr: string;
  labelEn: string;
  crustColor: string;
  rimWidth: number;
}

export interface SauceOption {
  key: SauceKey;
  labelAr: string;
  labelEn: string;
  fillColor: string;
}

export interface ToppingOption {
  key: ToppingKey;
  labelAr: string;
  labelEn: string;
  swatchColor: string;
}

export const DOUGH_OPTIONS: ReadonlyArray<DoughOption> = [
  {
    key: "classic",
    labelAr: "عجينة نابولية كلاسيكية",
    labelEn: "Classic Neapolitan",
    crustColor: "#D9A86C",
    rimWidth: 16,
  },
  {
    key: "thin",
    labelAr: "عجينة مقرمشة رفيعة",
    labelEn: "Crispy Thin Crust",
    crustColor: "#C99252",
    rimWidth: 9,
  },
  {
    key: "stuffed",
    labelAr: "أطراف محشوة بالجبن",
    labelEn: "Cheese-Stuffed Crust",
    crustColor: "#E5B974",
    rimWidth: 21,
  },
];

export const SAUCE_OPTIONS: ReadonlyArray<SauceOption> = [
  {
    key: "tomato",
    labelAr: "صلصة طماطم طازجة",
    labelEn: "Fresh Tomato Sauce",
    fillColor: "#C83424",
  },
  {
    key: "white",
    labelAr: "كريمة بيضاء بالجبن",
    labelEn: "Creamy White Sauce",
    fillColor: "#F3E5C2",
  },
  {
    key: "pesto",
    labelAr: "بيستو الريحان الأخضر",
    labelEn: "Garden Basil Pesto",
    fillColor: "#4A7D43",
  },
];

export const TOPPING_OPTIONS: ReadonlyArray<ToppingOption> = [
  { key: "mozzarella", labelAr: "موزاريلا", labelEn: "Mozzarella", swatchColor: "#FFF7DC" },
  { key: "basil", labelAr: "ريحان", labelEn: "Basil", swatchColor: "#2F7A49" },
  { key: "mushroom", labelAr: "فطر", labelEn: "Mushroom", swatchColor: "#B79B84" },
  { key: "olive", labelAr: "زيتون", labelEn: "Olives", swatchColor: "#3A312C" },
  { key: "corn", labelAr: "ذرة حلوة", labelEn: "Sweet Corn", swatchColor: "#F5C451" },
  { key: "pepper", labelAr: "فلفل ملون", labelEn: "Bell Pepper", swatchColor: "#E45D2F" },
  { key: "tomato", labelAr: "طماطم كرزية", labelEn: "Cherry Tomato", swatchColor: "#D93628" },
];

export const SLICE_CUT_OPTIONS: ReadonlyArray<SliceCutOption> = [4, 6, 8];

export interface PizzaOrderSpec {
  id: string;
  tableNumber: number;
  titleAr: string;
  titleEn: string;
  difficulty: ChallengeDifficulty;
  requiredToppings: readonly ToppingKey[];
}

export const PIZZA_ORDERS: ReadonlyArray<PizzaOrderSpec> = [
  {
    id: "order-cheese-mushroom",
    tableNumber: 1,
    titleAr: "بيتزا الجبن والفطر",
    titleEn: "Cheese & Mushroom",
    difficulty: "easy",
    requiredToppings: ["mozzarella", "mushroom"],
  },
  {
    id: "order-olive-corn",
    tableNumber: 2,
    titleAr: "بيتزا الزيتون والذرة",
    titleEn: "Olive & Sweet Corn",
    difficulty: "easy",
    requiredToppings: ["olive", "corn"],
  },
  {
    id: "order-tomato-basil",
    tableNumber: 3,
    titleAr: "مارغريتا الطماطم والريحان",
    titleEn: "Tomato & Basil Margherita",
    difficulty: "medium",
    requiredToppings: ["mozzarella", "tomato", "basil"],
  },
  {
    id: "order-garden-pepper",
    tableNumber: 4,
    titleAr: "حديقة الفلفل والزيتون",
    titleEn: "Garden Pepper & Olive",
    difficulty: "medium",
    requiredToppings: ["mozzarella", "pepper", "olive"],
  },
  {
    id: "order-trattoria-supreme",
    tableNumber: 5,
    titleAr: "سبريم المطعم الإيطالي",
    titleEn: "Trattoria Supreme",
    difficulty: "hard",
    requiredToppings: ["mozzarella", "mushroom", "olive", "pepper", "basil"],
  },
  {
    id: "order-sunny-harvest",
    tableNumber: 6,
    titleAr: "حصاد الشمس الذهبي",
    titleEn: "Golden Harvest Special",
    difficulty: "hard",
    requiredToppings: ["mozzarella", "corn", "tomato", "pepper", "basil"],
  },
];

export interface PizzaScoreResult {
  hits: number;
  missing: number;
  extra: number;
  accuracyPercent: number;
  speedBonus: number;
  points: number;
  isPerfect: boolean;
}

export function scorePizzaOrder(params: {
  order: PizzaOrderSpec;
  placedToppings: readonly ToppingKey[];
  elapsedSeconds: number;
  durationSeconds: number;
  difficulty: ChallengeDifficulty;
  calmMode: boolean;
}): PizzaScoreResult {
  const required = new Set<ToppingKey>(params.order.requiredToppings);
  const placed = new Set<ToppingKey>(params.placedToppings);

  let hits = 0;
  let extra = 0;
  for (const item of placed) {
    if (required.has(item)) {
      hits += 1;
    } else {
      extra += 1;
    }
  }
  const missing = Math.max(0, required.size - hits);
  if (hits === 0) {
    return {
      hits: 0,
      missing: required.size,
      extra,
      accuracyPercent: 0,
      speedBonus: 0,
      points: 0,
      isPerfect: false,
    };
  }

  const penaltyRatio = Math.max(0, (hits - extra * 0.5) / Math.max(1, required.size));
  const accuracyPercent = Math.round(Math.min(100, Math.max(0, penaltyRatio * 100)));
  const isPerfect = missing === 0 && extra === 0;

  const difficultyMultiplier =
    params.difficulty === "hard" ? 1.5 : params.difficulty === "medium" ? 1.2 : 1;

  const safeDuration = Math.max(10, params.durationSeconds);
  const remainingRatio = Math.max(0, (safeDuration - Math.max(0, params.elapsedSeconds)) / safeDuration);
  const speedBonus =
    !params.calmMode && isPerfect ? Math.round(remainingRatio * 40 * difficultyMultiplier) : 0;

  const basePoints = Math.round(accuracyPercent * difficultyMultiplier);
  return {
    hits,
    missing,
    extra,
    accuracyPercent,
    speedBonus,
    points: basePoints + speedBonus,
    isPerfect,
  };
}

export function getOrdersForDifficulty(difficulty: ChallengeDifficulty): PizzaOrderSpec[] {
  if (difficulty === "easy") {
    return PIZZA_ORDERS.filter((order) => order.difficulty === "easy" || order.id === "order-tomato-basil");
  }
  if (difficulty === "medium") {
    return PIZZA_ORDERS.filter((order) => order.difficulty !== "hard");
  }
  return [...PIZZA_ORDERS];
}

/**
 * Extensible schema reserved for future physical chef kits.
 * Intentionally excludes prices, SKUs, carts, or fake checkout state.
 */
export interface FutureChefKitItem {
  id: string;
  key: "chef-hat" | "apron" | "pizza-box" | "recipe-cards" | "party-kit";
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  availability: "planned";
  customizableFields: readonly string[];
}

export const FUTURE_CHEF_KIT_ITEMS: ReadonlyArray<FutureChefKitItem> = [
  {
    id: "kit-chef-hat",
    key: "chef-hat",
    titleAr: "قبعة الشيف المطبوعة",
    titleEn: "Personalized Chef Hat",
    descriptionAr: "مخصصة باسم الطفل أو اسم المطعم الصغير في مناسبتكم.",
    descriptionEn: "Ready to carry the child name or trattoria title.",
    availability: "planned",
    customizableFields: ["chefName", "restaurantName"],
  },
  {
    id: "kit-apron",
    key: "apron",
    titleAr: "مريلة المطبخ المربعة",
    titleEn: "Checkered Kitchen Apron",
    descriptionAr: "قماش إيطالي أحمر وأبيض مستوحى من ورشة البيتزا.",
    descriptionEn: "Red-and-white gingham cotton inspired by the workshop.",
    availability: "planned",
    customizableFields: ["chefName", "accentColor"],
  },
  {
    id: "kit-pizza-box",
    key: "pizza-box",
    titleAr: "علبة بيتزا كرافت مطبوعة",
    titleEn: "Printed Kraft Pizza Box",
    descriptionAr: "واجهة العلبة تحمل شعار الدعوة وتاريخ المناسبة.",
    descriptionEn: "Kraft lid layout synced with your invitation header.",
    availability: "planned",
    customizableFields: ["restaurantName", "eventDate"],
  },
  {
    id: "kit-recipe-cards",
    key: "recipe-cards",
    titleAr: "بطاقات وصفات مطبوعة",
    titleEn: "Printed Recipe Cards",
    descriptionAr: "مجموعة بطاقات مربوطة بخيط الكتان للضيوف الصغار.",
    descriptionEn: "Twine-tied keepsake cards featuring favorite pizza builds.",
    availability: "planned",
    customizableFields: ["signaturePizzaName", "toppings"],
  },
  {
    id: "kit-party-kit",
    key: "party-kit",
    titleAr: "طقم حفلة البيتزا الكامل",
    titleEn: "Complete Pizza Party Kit",
    descriptionAr: "هيكل جاهز للربط المستقبلي بمتجر المنصة عند تفعيله.",
    descriptionEn: "Structured placeholder prepared for future store activation.",
    availability: "planned",
    customizableFields: ["guestCount", "restaurantName"],
  },
];

export interface ChefChallengeSummary {
  played: boolean;
  score: number;
  accuracyPercent: number;
  ordersCompleted: number;
  difficulty: ChallengeDifficulty;
  calmMode: boolean;
}

export interface SignaturePizzaDesign {
  dough: DoughKey;
  sauce: SauceKey;
  toppings: ToppingKey[];
  slices: SliceCutOption;
  pizzaName: string;
  chefName: string;
}

export function sanitizeChefText(raw: string | null | undefined, maxLength = 80): string {
  if (!raw) return "";
  return String(raw)
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface CountdownSnapshot {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  valid: boolean;
}

export function formatKitchenCountdown(
  targetIso: string | Date | null | undefined,
  nowMs: number,
): CountdownSnapshot {
  if (!targetIso) {
    return { expired: false, days: 0, hours: 0, minutes: 0, seconds: 0, valid: false };
  }
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return { expired: false, days: 0, hours: 0, minutes: 0, seconds: 0, valid: false };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0, valid: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { expired: false, days, hours, minutes, seconds, valid: true };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function renderSignaturePizzaCanvasPng(
  design: SignaturePizzaDesign,
  locale: "ar" | "en",
  restaurantName: string,
): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isAr = locale === "ar";
  const safePizzaName = sanitizeChefText(design.pizzaName, 48) || (isAr ? "بيتزا الشيف الخاصة" : "Chef Signature Pizza");
  const safeChef = sanitizeChefText(design.chefName, 40);
  const safeRestaurant = sanitizeChefText(restaurantName, 48) || (isAr ? "مطبخ الشيف الصغير" : "Little Chef Pizzeria");

  ctx.fillStyle = LITTLE_CHEF_PALETTE.cream;
  ctx.fillRect(0, 0, 1080, 1080);

  // Subtle checkered top & bottom border
  const tile = 36;
  for (let x = 0; x < 1080; x += tile) {
    ctx.fillStyle = (x / tile) % 2 === 0 ? LITTLE_CHEF_PALETTE.tomatoRed : "#FFFFFF";
    ctx.fillRect(x, 0, tile, tile);
    ctx.fillStyle = (x / tile) % 2 === 1 ? LITTLE_CHEF_PALETTE.tomatoRed : "#FFFFFF";
    ctx.fillRect(x, 1080 - tile, tile, tile);
  }

  ctx.strokeStyle = LITTLE_CHEF_PALETTE.naturalWood;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 56, 68, 968, 944, 34);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = LITTLE_CHEF_PALETTE.basilGreen;
  ctx.font = "700 28px sans-serif";
  ctx.fillText(safeRestaurant, 540, 146);

  ctx.fillStyle = LITTLE_CHEF_PALETTE.tomatoRed;
  ctx.font = "800 54px sans-serif";
  ctx.fillText(safePizzaName, 540, 218);

  // Wooden peel circle
  ctx.fillStyle = LITTLE_CHEF_PALETTE.warmKraft;
  ctx.beginPath();
  ctx.arc(540, 535, 290, 0, Math.PI * 2);
  ctx.fill();

  const dough: DoughOption =
    DOUGH_OPTIONS.find((item) => item.key === design.dough) ?? {
      key: "classic",
      labelAr: "عجينة نابولية كلاسيكية",
      labelEn: "Classic Neapolitan",
      crustColor: "#D9A86C",
      rimWidth: 16,
    };
  const sauce: SauceOption =
    SAUCE_OPTIONS.find((item) => item.key === design.sauce) ?? {
      key: "tomato",
      labelAr: "صلصة طماطم طازجة",
      labelEn: "Fresh Tomato Sauce",
      fillColor: "#C83424",
    };

  // Crust
  ctx.fillStyle = dough.crustColor;
  ctx.beginPath();
  ctx.arc(540, 535, 245, 0, Math.PI * 2);
  ctx.fill();

  // Sauce
  ctx.fillStyle = sauce.fillColor;
  ctx.beginPath();
  ctx.arc(540, 535, 245 - dough.rimWidth * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Toppings placed deterministically
  const seedAngles = [0.2, 1.1, 2.0, 2.9, 3.8, 4.7, 5.5];
  design.toppings.forEach((toppingKey, tIdx) => {
    const opt = TOPPING_OPTIONS.find((item) => item.key === toppingKey);
    if (!opt) return;
    ctx.fillStyle = opt.swatchColor;
    for (let i = 0; i < 6; i += 1) {
      const angle = (seedAngles[(i + tIdx) % seedAngles.length] ?? 0.2) + i * 0.92;
      const radius = 58 + ((i * 47 + tIdx * 31) % 135);
      const px = 540 + Math.cos(angle) * radius;
      const py = 535 + Math.sin(angle) * radius;
      ctx.beginPath();
      if (toppingKey === "basil") {
        ctx.ellipse(px, py, 20, 10, angle, 0, Math.PI * 2);
      } else if (toppingKey === "corn") {
        ctx.arc(px, py, 9, 0, Math.PI * 2);
      } else if (toppingKey === "olive") {
        ctx.arc(px, py, 14, 0, Math.PI * 2);
      } else {
        ctx.arc(px, py, 19, 0, Math.PI * 2);
      }
      ctx.fill();
      if (toppingKey === "olive") {
        ctx.fillStyle = sauce.fillColor;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = opt.swatchColor;
      }
    }
  });

  // Slice lines
  ctx.strokeStyle = "rgba(47, 29, 18, 0.28)";
  ctx.lineWidth = 3;
  for (let i = 0; i < design.slices / 2; i += 1) {
    const a = (i * Math.PI) / (design.slices / 2);
    ctx.beginPath();
    ctx.moveTo(540 - Math.cos(a) * 240, 535 - Math.sin(a) * 240);
    ctx.lineTo(540 + Math.cos(a) * 240, 535 + Math.sin(a) * 240);
    ctx.stroke();
  }

  ctx.fillStyle = LITTLE_CHEF_PALETTE.espresso;
  ctx.font = "600 28px sans-serif";
  const toppingNames = design.toppings
    .map((key) => {
      const found = TOPPING_OPTIONS.find((item) => item.key === key);
      return found ? (isAr ? found.labelAr : found.labelEn) : "";
    })
    .filter(Boolean)
    .join(" · ");
  ctx.fillText(toppingNames || (isAr ? "مارغريتا كلاسيكية" : "Classic Margherita"), 540, 882);

  if (safeChef) {
    ctx.fillStyle = LITTLE_CHEF_PALETTE.naturalWood;
    ctx.font = "700 30px sans-serif";
    ctx.fillText(
      isAr ? `من إعداد: ${safeChef}` : `Crafted by: ${safeChef}`,
      540,
      942,
    );
  }

  ctx.fillStyle = LITTLE_CHEF_PALETTE.inkMuted;
  ctx.font = "500 22px sans-serif";
  ctx.fillText(
    isAr
      ? `${isAr ? dough.labelAr : dough.labelEn} · ${design.slices} شرائح`
      : `${dough.labelEn} · ${design.slices} slices`,
    540,
    988,
  );

  return canvas.toDataURL("image/png");
}

export interface ChefCertificatePayload {
  guestName?: string;
  restaurantName: string;
  occasionTitle: string;
  signaturePizzaName?: string;
  challengeSummary?: ChefChallengeSummary | null;
  dateLabel: string;
  locale: "ar" | "en";
}

export function renderChefCertificateCanvasPng(
  payload: ChefCertificatePayload,
): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 840;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isAr = payload.locale === "ar";
  const safeGuest = sanitizeChefText(payload.guestName, 44);
  const safeRestaurant = sanitizeChefText(payload.restaurantName, 52) || (isAr ? "مطبخ الشيف الصغير" : "Little Chef Pizzeria");
  const safeOccasion = sanitizeChefText(payload.occasionTitle, 64) || (isAr ? "ورشة البيتزا الإيطالية" : "Italian Pizza Party");
  const safePizza = sanitizeChefText(payload.signaturePizzaName, 48);

  ctx.fillStyle = LITTLE_CHEF_PALETTE.parchment;
  ctx.fillRect(0, 0, 1200, 840);

  // Double border frame
  ctx.strokeStyle = LITTLE_CHEF_PALETTE.basilGreen;
  ctx.lineWidth = 10;
  drawRoundedRect(ctx, 36, 36, 1128, 768, 28);
  ctx.stroke();

  ctx.strokeStyle = LITTLE_CHEF_PALETTE.cheeseYellow;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 56, 56, 1088, 728, 22);
  ctx.stroke();

  // Checkered ribbon accent
  for (let x = 90; x < 1110; x += 28) {
    ctx.fillStyle = Math.floor(x / 28) % 2 === 0 ? LITTLE_CHEF_PALETTE.tomatoRed : "#FFFFFF";
    ctx.fillRect(x, 86, 28, 16);
  }

  // Chef hat vector emblem
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = LITTLE_CHEF_PALETTE.espresso;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(572, 168, 26, 0, Math.PI * 2);
  ctx.arc(600, 152, 30, 0, Math.PI * 2);
  ctx.arc(628, 168, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(574, 178, 52, 32);
  ctx.strokeRect(574, 178, 52, 32);

  ctx.textAlign = "center";
  ctx.fillStyle = LITTLE_CHEF_PALETTE.basilGreen;
  ctx.font = "700 28px sans-serif";
  ctx.fillText(safeRestaurant, 600, 262);

  ctx.fillStyle = LITTLE_CHEF_PALETTE.tomatoRed;
  ctx.font = "800 58px sans-serif";
  ctx.fillText(isAr ? "شهادة شيف بيتزا معتمد" : "Certified Junior Pizza Chef", 600, 336);

  ctx.fillStyle = LITTLE_CHEF_PALETTE.inkMuted;
  ctx.font = "500 28px sans-serif";
  ctx.fillText(
    isAr ? "تُمنح بكل فخر وتقدير إلى" : "Proudly awarded to",
    600,
    404,
  );

  ctx.fillStyle = LITTLE_CHEF_PALETTE.espresso;
  ctx.font = "800 52px sans-serif";
  ctx.fillText(
    safeGuest || (isAr ? "ضيفنا الشيف المبدع" : "Valued Guest Chef"),
    600,
    476,
  );

  ctx.strokeStyle = LITTLE_CHEF_PALETTE.warmKraft;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 498);
  ctx.lineTo(880, 498);
  ctx.stroke();

  ctx.fillStyle = LITTLE_CHEF_PALETTE.naturalWood;
  ctx.font = "600 28px sans-serif";
  ctx.fillText(safeOccasion, 600, 554);

  const lines: string[] = [];
  if (safePizza) {
    lines.push(
      isAr ? `الوصفة الخاصة: ${safePizza}` : `Signature Pizza: ${safePizza}`,
    );
  }
  if (payload.challengeSummary?.played) {
    lines.push(
      isAr
        ? `نتيجة التحدي: ${payload.challengeSummary.score} نقطة · دقة ${payload.challengeSummary.accuracyPercent}%`
        : `Challenge Score: ${payload.challengeSummary.score} pts · ${payload.challengeSummary.accuracyPercent}% accuracy`,
    );
  }
  ctx.fillStyle = LITTLE_CHEF_PALETTE.espresso;
  ctx.font = "600 26px sans-serif";
  lines.forEach((line, idx) => {
    ctx.fillText(line, 600, 616 + idx * 42);
  });

  // Tomato seal stamp
  ctx.fillStyle = LITTLE_CHEF_PALETTE.tomatoRed;
  ctx.beginPath();
  ctx.arc(1000, 672, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = LITTLE_CHEF_PALETTE.cheeseYellow;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1000, 672, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 22px sans-serif";
  ctx.fillText(isAr ? "معتمد" : "CERTIFIED", 1000, 668);
  ctx.font = "700 18px sans-serif";
  ctx.fillText("LITTLE CHEF", 1000, 696);

  // Date footer
  ctx.textAlign = "left";
  ctx.fillStyle = LITTLE_CHEF_PALETTE.inkMuted;
  ctx.font = "600 22px sans-serif";
  ctx.fillText(sanitizeChefText(payload.dateLabel, 48), 110, 728);

  return canvas.toDataURL("image/png");
}
