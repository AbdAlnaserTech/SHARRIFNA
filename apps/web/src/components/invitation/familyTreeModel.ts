/**
 * Little Safari — Scalable Family Tree Layout Engine & Export Renderer
 *
 * Cleanly lays out 5, 30, or 100+ family members across flexible branches
 * without node overlaps, keeping "أصدقاء العائلة" (Family Friends) strictly
 * separated from relatives. Exports high-res Portrait PNG (1080x1920),
 * Landscape PNG (1920x1080), and exact-dimension single-page PDF 1.4.
 */

export type FamilyBranchKey =
  | "grandparents"
  | "parents"
  | "siblings"
  | "paternal"
  | "maternal"
  | "extended"
  | "friends";

export interface FamilyMember {
  id: string;
  firstName: string;
  relationLabelAr: string;
  relationLabelEn: string;
  branch: FamilyBranchKey;
  note?: string;
  photoUrl?: string | null;
  approved: boolean;
  includeInExport: boolean;
}

export interface FamilyJoinRequest {
  id: string;
  firstName: string;
  relationLabel: string;
  note?: string;
  createdAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export const FAMILY_BRANCHES: Array<{ key: FamilyBranchKey; ar: string; en: string; isRelative: boolean }> = [
  { key: "grandparents", ar: "الأجداد والجدات", en: "Grandparents", isRelative: true },
  { key: "parents", ar: "الوالدان", en: "Parents", isRelative: true },
  { key: "siblings", ar: "الإخوة والأخوات", en: "Siblings", isRelative: true },
  { key: "paternal", ar: "الأعمام والعمات", en: "Paternal Family", isRelative: true },
  { key: "maternal", ar: "الأخوال والخالات", en: "Maternal Family", isRelative: true },
  { key: "extended", ar: "أقارب إضافيون", en: "Extended Relatives", isRelative: true },
  { key: "friends", ar: "أصدقاء العائلة", en: "Family Friends", isRelative: false },
];

export interface TreeLayoutNode {
  member: FamilyMember;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TreeLayoutResult {
  nodes: TreeLayoutNode[];
  branchHeaders: Array<{ branch: FamilyBranchKey; label: string; x: number; y: number }>;
  totalHeight: number;
  totalWidth: number;
}

/** Deterministic overlap-free grid-tiered layout supporting 5, 30, or 100+ members */
export function computeScalableFamilyTreeLayout(
  members: FamilyMember[],
  options: { width: number; isAr: boolean; includeFriends?: boolean }
): TreeLayoutResult {
  const { width, isAr, includeFriends = true } = options;
  const approved = members.filter((m) => m.approved && (includeFriends || m.branch !== "friends"));
  const padX = Math.max(40, width * 0.05);
  const usableW = width - padX * 2;
  const nodeW = width >= 1400 ? 156 : width >= 900 ? 142 : 126;
  const nodeH = 54;
  const gapX = 14;
  const gapY = 14;
  const maxPerRow = Math.max(2, Math.floor((usableW + gapX) / (nodeW + gapX)));

  const nodes: TreeLayoutNode[] = [];
  const branchHeaders: Array<{ branch: FamilyBranchKey; label: string; x: number; y: number }> = [];
  let cursorY = 195;

  for (const b of FAMILY_BRANCHES) {
    if (!includeFriends && !b.isRelative) continue;
    const list = approved.filter((m) => m.branch === b.key);
    if (list.length === 0) continue;

    branchHeaders.push({
      branch: b.key,
      label: isAr ? b.ar : b.en,
      x: width / 2,
      y: cursorY,
    });
    cursorY += 34;

    const rows = Math.ceil(list.length / maxPerRow);
    for (let r = 0; r < rows; r++) {
      const slice = list.slice(r * maxPerRow, (r + 1) * maxPerRow);
      const rowW = slice.length * nodeW + Math.max(0, slice.length - 1) * gapX;
      const startX = (width - rowW) / 2;
      slice.forEach((member, idx) => {
        nodes.push({
          member,
          x: startX + idx * (nodeW + gapX),
          y: cursorY,
          w: nodeW,
          h: nodeH,
        });
      });
      cursorY += nodeH + gapY;
    }
    cursorY += 22;
  }

  return {
    nodes,
    branchHeaders,
    totalWidth: width,
    totalHeight: Math.max(540, cursorY + 60),
  };
}

/** Draw decorative olive leaf cluster on Canvas */
function drawOliveBranchMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  dir: -1 | 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = "#87966C";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(35, -18, 74, -8);
  ctx.stroke();
  ctx.fillStyle = "#87966C";
  [
    [22, -12, -0.5],
    [40, -20, -0.35],
    [58, -14, -0.18],
    [28, -2, 0.55],
    [48, -4, 0.4],
  ].forEach(([lx, ly, rot]) => {
    ctx.save();
    ctx.translate(lx ?? 0, ly ?? 0);
    ctx.rotate(rot ?? 0);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

/** Render printable/shareable Family Tree keepsake poster onto Canvas */
export function renderFamilyTreePosterCanvas(
  canvas: HTMLCanvasElement,
  params: {
    babyName: string;
    familyName: string;
    dateLabel?: string;
    members: FamilyMember[];
    orientation: "portrait" | "landscape";
    isAr: boolean;
  }
): void {
  const width = params.orientation === "landscape" ? 1920 : 1080;
  const minHeight = params.orientation === "landscape" ? 1080 : 1920;
  const exportMembers = params.members.filter((m) => m.approved && m.includeInExport);
  const layout = computeScalableFamilyTreeLayout(exportMembers, {
    width,
    isAr: params.isAr,
    includeFriends: true,
  });
  const height = Math.max(minHeight, layout.totalHeight + 80);

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm ivory natural paper backdrop
  ctx.fillStyle = "#F8F3E7";
  ctx.fillRect(0, 0, width, height);

  // Double walnut wooden frame
  ctx.strokeStyle = "#66452F";
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.strokeStyle = "#87966C";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 46, width - 92, height - 92);

  // Top olive branches & title
  drawOliveBranchMark(ctx, width / 2 - 190, 96, 1.15, -1);
  drawOliveBranchMark(ctx, width / 2 + 190, 96, 1.15, 1);

  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  ctx.fillStyle = "#244D38";
  ctx.font = `700 ${width >= 1400 ? 48 : 42}px "Amiri", "Tajawal", serif`;
  ctx.fillText(
    params.isAr ? `شجرة محبة ${params.babyName}` : `${params.babyName}'s Roots of Love`,
    width / 2,
    102
  );

  ctx.fillStyle = "#BD7047";
  ctx.font = `600 22px "Tajawal", sans-serif`;
  ctx.fillText(
    [params.familyName, params.dateLabel].filter(Boolean).join(" · "),
    width / 2,
    144
  );

  // Branch headers & gentle connector lines
  layout.branchHeaders.forEach((h) => {
    ctx.strokeStyle = h.branch === "friends" ? "rgba(189,112,71,0.4)" : "rgba(135,150,108,0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.16, h.y + 8);
    ctx.lineTo(width * 0.84, h.y + 8);
    ctx.stroke();

    ctx.fillStyle = "#F8F3E7";
    ctx.fillRect(h.x - 130, h.y - 14, 260, 32);
    ctx.fillStyle = h.branch === "friends" ? "#BD7047" : "#244D38";
    ctx.font = `700 20px "Tajawal", sans-serif`;
    ctx.fillText(h.label, h.x, h.y + 8);
  });

  // Member cards (overlap-free)
  layout.nodes.forEach((n) => {
    const isFriend = n.member.branch === "friends";
    ctx.fillStyle = isFriend ? "#FFF9F2" : "#FFFFFF";
    ctx.strokeStyle = isFriend ? "#BD7047" : "#87966C";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(n.x, n.y, n.w, n.h, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#244D38";
    ctx.font = `700 16px "Tajawal", sans-serif`;
    ctx.fillText(n.member.firstName.slice(0, 18), n.x + n.w / 2, n.y + 23);

    ctx.fillStyle = isFriend ? "#BD7047" : "#66452F";
    ctx.font = `500 12px "Tajawal", sans-serif`;
    ctx.fillText(
      (params.isAr ? n.member.relationLabelAr : n.member.relationLabelEn).slice(0, 20),
      n.x + n.w / 2,
      n.y + 42
    );
  });

  ctx.fillStyle = "rgba(102,69,47,0.65)";
  ctx.font = `500 16px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr
      ? `جذور المحبة · ${exportMembers.length} اسماً مصرحاً به · INVAILIX`
      : `Roots of Love · ${exportMembers.length} approved names · INVAILIX`,
    width / 2,
    height - 62
  );
}

/** Build a printable single-page PDF 1.4 Blob from the rendered tree canvas */
export function buildTreePdfBlob(canvas: HTMLCanvasElement): Blob {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const base64 = dataUrl.split(",")[1] || "";
  const binStr = atob(base64);
  const jpegBytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    jpegBytes[i] = binStr.charCodeAt(i);
  }
  const wPt = (canvas.width * 0.42).toFixed(2);
  const hPt = (canvas.height * 0.42).toFixed(2);
  const enc = new TextEncoder();
  const header = enc.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const obj1 = enc.encode("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  const obj2 = enc.encode("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  const obj3 = enc.encode(`3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${wPt} ${hPt}] /Contents 5 0 R >>\nendobj\n`);
  const obj4Head = enc.encode(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  const obj4Tail = enc.encode("\nendstream\nendobj\n");
  const contentStream = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
  const obj5 = enc.encode(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);
  const parts: Uint8Array[] = [header];
  const offsets: number[] = [0];
  let cursor = header.length;
  const push = (a: Uint8Array) => { parts.push(a); cursor += a.length; };
  offsets.push(cursor); push(obj1);
  offsets.push(cursor); push(obj2);
  offsets.push(cursor); push(obj3);
  offsets.push(cursor); push(obj4Head); push(jpegBytes); push(obj4Tail);
  offsets.push(cursor); push(obj5);
  const xrefStart = cursor;
  const xref = ["xref", "0 6", "0000000000 65535 f "];
  for (let i = 1; i <= 5; i++) xref.push(`${String(offsets[i] ?? 0).padStart(10, "0")} 00000 n `);
  push(enc.encode(`${xref.join("\n")}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`));
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
