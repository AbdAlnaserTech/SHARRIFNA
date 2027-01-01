import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  FAMILY_BRANCHES,
  computeScalableFamilyTreeLayout,
  type FamilyBranchKey,
  type FamilyMember,
} from "../../apps/web/src/components/invitation/familyTreeModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-courtyard-wide.jpg",
  "02-olive-tree.jpg",
  "03-nursery.jpg",
  "04-safari-stage.jpg",
  "05-hospitality.jpg",
  "06-invitation-card.jpg",
];

function makeSampleMembers(count: number): FamilyMember[] {
  const branches: FamilyBranchKey[] = FAMILY_BRANCHES.map((b) => b.key);
  return Array.from({ length: count }, (_, idx) => {
    const branch = branches[idx % branches.length]!;
    return {
      id: `member_${idx + 1}`,
      firstName: `عضو ${idx + 1}`,
      relationLabelAr: branch === "friends" ? "صديق العائلة" : "قريب",
      relationLabelEn: branch === "friends" ? "Family Friend" : "Relative",
      branch,
      approved: true,
      includeInExport: true,
    };
  });
}

function assertNoOverlap(
  nodes: Array<{ x: number; y: number; w: number; h: number; member: FamilyMember }>
) {
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]!;
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j]!;
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
      expect(
        overlapX && overlapY,
        `Overlap detected between ${a.member.id} and ${b.member.id}`
      ).toBe(false);
    }
  }
}

describe("Phase 69: Little Safari (newborn-sage-cart-reception v2) Upgrade & Scalable Family Tree", () => {
  it("preserves slug, aliases, pricing tier, motifKey, and upgrades metadata to Little Safari", () => {
    const theme = findWeddingThemeOrNull("newborn-sage-cart-reception");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("newborn-sage-cart-reception");
    expect(theme!.nameAr).toBe("جذور المحبة");
    expect(theme!.nameEn).toBe("Little Safari");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["sage-cart-reception", "sage-boho-newborn", "newborn-olive-arch"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.motifKey).toBe("anime-kids");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_little_safari.mp4");
    expect(hasRegisteredShowcase("newborn-sage-cart-reception")).toBe(true);
  });

  it("stages the 6 supplied exclusive JPGs + MP4 while keeping legacy v1 media intact", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-little-safari");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_little_safari.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_sage_cart_reception.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_sage_cart_reception.mp4")
      )
    ).toBe(true);
  });

  it("lays out 5, 30, and 100 approved members with zero overlaps across portrait and landscape canvases", () => {
    for (const count of [5, 30, 100]) {
      for (const width of [1080, 1920]) {
        const members = makeSampleMembers(count);
        const layout = computeScalableFamilyTreeLayout(members, {
          width,
          isAr: true,
          includeFriends: true,
        });
        expect(layout.nodes.length).toBe(count);
        assertNoOverlap(layout.nodes);
        for (const node of layout.nodes) {
          expect(node.x).toBeGreaterThanOrEqual(0);
          expect(node.x + node.w).toBeLessThanOrEqual(width);
          expect(node.y + node.h).toBeLessThanOrEqual(layout.totalHeight);
        }
      }
    }
  });

  it("excludes unapproved members and keeps the Family Friends branch strictly separated", () => {
    const members: FamilyMember[] = [
      ...makeSampleMembers(10),
      {
        id: "pending_1",
        firstName: "ضيف بانتظار الموافقة",
        relationLabelAr: "قريب",
        relationLabelEn: "Relative",
        branch: "extended",
        approved: false,
        includeInExport: true,
      },
    ];

    const withFriends = computeScalableFamilyTreeLayout(members, {
      width: 1080,
      isAr: true,
      includeFriends: true,
    });
    expect(withFriends.nodes.length).toBe(10);
    expect(withFriends.nodes.some((n) => n.member.id === "pending_1")).toBe(false);

    const withoutFriends = computeScalableFamilyTreeLayout(members, {
      width: 1080,
      isAr: true,
      includeFriends: false,
    });
    expect(withoutFriends.nodes.some((n) => n.member.branch === "friends")).toBe(false);
    expect(withoutFriends.branchHeaders.some((h) => h.branch === "friends")).toBe(false);

    const friendsHeader = withFriends.branchHeaders.find((h) => h.branch === "friends");
    const lastRelativeMaxY = Math.max(
      ...withFriends.nodes.filter((n) => n.member.branch !== "friends").map((n) => n.y + n.h)
    );
    expect(friendsHeader).toBeDefined();
    expect(friendsHeader!.y).toBeGreaterThan(lastRelativeMaxY);
  });

  it("guards legacy v1 invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "newborn-sage-cart-reception"');

    const files = [
      "apps/web/src/components/invitation/LittleSafariShowcase.tsx",
      "apps/web/src/components/invitation/LittleSafariFamilyTree.tsx",
      "apps/web/src/components/invitation/familyTreeModel.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must not use Math.random()`).not.toContain("Math.random()");
      expect(src, `${rel} must not include Unicode emoji pictographs`).not.toMatch(
        /[\u{1F300}-\u{1FAFF}]/u
      );
    }
  });
});
