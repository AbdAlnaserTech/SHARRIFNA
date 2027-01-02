"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  findWeddingThemeOrNull,
  type InvitationRenderData,
} from "@sharrifna/shared";

export interface UnifiedShowcaseRenderProps {
  data: InvitationRenderData;
  viewportMode?: "mobile" | "tablet";
  defaultPaperMode?: "ivory" | "dark";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

function ShowcaseLoadingFallback() {
  return (
    <div
      data-testid="template-registry-loading"
      className="w-full min-h-[540px] rounded-3xl bg-[#110E0C] border border-[#BC9368]/30 flex flex-col items-center justify-center gap-3 p-8 text-center"
    >
      <div className="w-10 h-10 rounded-full border-2 border-[#BC9368]/30 border-t-[#BC9368] animate-spin" />
      <p className="text-xs font-bold text-[#D5B490]">
        جارٍ تحميل تجربة الدعوة التفاعلية...
      </p>
    </div>
  );
}

const SilkRibbonAtelierShowcase = dynamic(() => import("./SilkRibbonAtelierShowcase").then((m) => m.SilkRibbonAtelierShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const BustanFloralStoryShowcase = dynamic(() => import("./BustanFloralStoryShowcase").then((m) => m.BustanFloralStoryShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const WardRoseEditorialShowcase = dynamic(() => import("./WardRoseEditorialShowcase").then((m) => m.WardRoseEditorialShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const VelvetAtelierNoirShowcase = dynamic(() => import("./VelvetAtelierNoirShowcase").then((m) => m.VelvetAtelierNoirShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LiwanOliveHeritageShowcase = dynamic(() => import("./LiwanOliveHeritageShowcase").then((m) => m.LiwanOliveHeritageShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const MihrabPalaceCeremonyShowcase = dynamic(() => import("./MihrabPalaceCeremonyShowcase").then((m) => m.MihrabPalaceCeremonyShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LilacDreamPavilionShowcase = dynamic(() => import("./LilacDreamPavilionShowcase").then((m) => m.LilacDreamPavilionShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const EmeraldEkranShowcase = dynamic(() => import("./EmeraldEkranShowcase").then((m) => m.EmeraldEkranShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const DiriyahNajdiHeritageShowcase = dynamic(() => import("./DiriyahNajdiHeritageShowcase").then((m) => m.DiriyahNajdiHeritageShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const PearlZafafNoirShowcase = dynamic(() => import("./PearlZafafNoirShowcase").then((m) => m.PearlZafafNoirShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const CrimsonOperaCurtainsShowcase = dynamic(() => import("./CrimsonOperaCurtainsShowcase").then((m) => m.CrimsonOperaCurtainsShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const MoonlitCoastWeddingShowcase = dynamic(() => import("./MoonlitCoastWeddingShowcase").then((m) => m.MoonlitCoastWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LuxuryUnboxingWeddingShowcase = dynamic(() => import("./LuxuryUnboxingWeddingShowcase").then((m) => m.LuxuryUnboxingWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const NeonCityWeddingShowcase = dynamic(() => import("./NeonCityWeddingShowcase").then((m) => m.NeonCityWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const VenueStoryWeddingShowcase = dynamic(() => import("./VenueStoryWeddingShowcase").then((m) => m.VenueStoryWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const NajdiHeritageWeddingShowcase = dynamic(() => import("./NajdiHeritageWeddingShowcase").then((m) => m.NajdiHeritageWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SaudiPearlPalaceWeddingShowcase = dynamic(() => import("./SaudiPearlPalaceWeddingShowcase").then((m) => m.SaudiPearlPalaceWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const ChateaucorePrincessShowcase = dynamic(() => import("./ChateaucorePrincessShowcase").then((m) => m.ChateaucorePrincessShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const StarlitFashionBirthdayShowcase = dynamic(() => import("./StarlitFashionBirthdayShowcase").then((m) => m.StarlitFashionBirthdayShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const MidnightBlackTieShowcase = dynamic(() => import("./MidnightBlackTieShowcase").then((m) => m.MidnightBlackTieShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RooftopAfterDarkShowcase = dynamic(() => import("./RooftopAfterDarkShowcase").then((m) => m.RooftopAfterDarkShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const PastelSpaceMissionShowcase = dynamic(() => import("./PastelSpaceMissionShowcase").then((m) => m.PastelSpaceMissionShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SafariStorybookShowcase = dynamic(() => import("./SafariStorybookShowcase").then((m) => m.SafariStorybookShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const WinterOperaGalaShowcase = dynamic(() => import("./WinterOperaGalaShowcase").then((m) => m.WinterOperaGalaShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const WinterCarouselVillageShowcase = dynamic(() => import("./WinterCarouselVillageShowcase").then((m) => m.WinterCarouselVillageShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const AlpineWinterExpressShowcase = dynamic(() => import("./AlpineWinterExpressShowcase").then((m) => m.AlpineWinterExpressShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RoseSnowCityShowcase = dynamic(() => import("./RoseSnowCityShowcase").then((m) => m.RoseSnowCityShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const DreamCarnivalBirthdayShowcase = dynamic(() => import("./DreamCarnivalBirthdayShowcase").then((m) => m.DreamCarnivalBirthdayShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RoyalMidnightWeddingShowcase = dynamic(() => import("./RoyalMidnightWeddingShowcase").then((m) => m.RoyalMidnightWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const MoonlightGardenWeddingShowcase = dynamic(() => import("./MoonlightGardenWeddingShowcase").then((m) => m.MoonlightGardenWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const ButterflyBloomShowcase = dynamic(() => import("./ButterflyBloomShowcase").then((m) => m.ButterflyBloomShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const ArabianHennaNightShowcase = dynamic(() => import("./ArabianHennaNightShowcase").then((m) => m.ArabianHennaNightShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LittleAviatorShowcase = dynamic(() => import("./LittleAviatorShowcase").then((m) => m.LittleAviatorShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SwanLullabyShowcase = dynamic(() => import("./SwanLullabyShowcase").then((m) => m.SwanLullabyShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const NajmDarnaShowcase = dynamic(() => import("./NajmDarnaShowcase").then((m) => m.NajmDarnaShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const BalloonAdventureShowcase = dynamic(() => import("./BalloonAdventureShowcase").then((m) => m.BalloonAdventureShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const BabyBoutiqueShowcase = dynamic(() => import("./BabyBoutiqueShowcase").then((m) => m.BabyBoutiqueShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SweetArrivalShowcase = dynamic(() => import("./SweetArrivalShowcase").then((m) => m.SweetArrivalShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LittleSafariShowcase = dynamic(() => import("./LittleSafariShowcase").then((m) => m.LittleSafariShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const EidWonderlandShowcase = dynamic(() => import("./EidWonderlandShowcase").then((m) => m.EidWonderlandShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LittleStarsCinemaShowcase = dynamic(() => import("./LittleStarsCinemaShowcase").then((m) => m.LittleStarsCinemaShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const GrandPrixBirthdayShowcase = dynamic(() => import("./GrandPrixBirthdayShowcase").then((m) => m.GrandPrixBirthdayShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const StarStudioShowcase = dynamic(() => import("./StarStudioShowcase").then((m) => m.StarStudioShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LittleChefShowcase = dynamic(() => import("./LittleChefShowcase").then((m) => m.LittleChefShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const DinoExpeditionShowcase = dynamic(() => import("./DinoExpeditionShowcase").then((m) => m.DinoExpeditionShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LittleArtistShowcase = dynamic(() => import("./LittleArtistShowcase").then((m) => m.LittleArtistShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const OrbitOneShowcase = dynamic(() => import("./OrbitOneShowcase").then((m) => m.OrbitOneShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SecretFileShowcase = dynamic(() => import("./SecretFileShowcase").then((m) => m.SecretFileShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SpringGardenStoryShowcase = dynamic(() => import("./SpringGardenStoryShowcase").then((m) => m.SpringGardenStoryShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const SpringGardenWeddingShowcase = dynamic(() => import("./SpringGardenWeddingShowcase").then((m) => m.SpringGardenWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const PearlPalaceWeddingShowcase = dynamic(() => import("./PearlPalaceWeddingShowcase").then((m) => m.PearlPalaceWeddingShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const CelestialBluePrinceShowcase = dynamic(() => import("./CelestialBluePrinceShowcase").then((m) => m.CelestialBluePrinceShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RoyalRosePalaceShowcase = dynamic(() => import("./RoyalRosePalaceShowcase").then((m) => m.RoyalRosePalaceShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RosePearlPrincessShowcase = dynamic(() => import("./RosePearlPrincessShowcase").then((m) => m.RosePearlPrincessShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RoyalBabyOasisShowcase = dynamic(() => import("./RoyalBabyOasisShowcase").then((m) => m.RoyalBabyOasisShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const AnimeSakuraFestivalShowcase = dynamic(() => import("./AnimeSakuraFestivalShowcase").then((m) => m.AnimeSakuraFestivalShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const AnimeKidsAdventureShowcase = dynamic(() => import("./AnimeKidsAdventureShowcase").then((m) => m.AnimeKidsAdventureShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const GraduationHonorsShowcase = dynamic(() => import("./GraduationHonorsShowcase").then((m) => m.GraduationHonorsShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const ExecutiveSummitShowcase = dynamic(() => import("./ExecutiveSummitShowcase").then((m) => m.ExecutiveSummitShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const LeadershipMajlisShowcase = dynamic(() => import("./LeadershipMajlisShowcase").then((m) => m.LeadershipMajlisShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const FutureHorizonShowcase = dynamic(() => import("./FutureHorizonShowcase").then((m) => m.FutureHorizonShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const RoyalCelebrationNightShowcase = dynamic(() => import("./RoyalCelebrationNightShowcase").then((m) => m.RoyalCelebrationNightShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });
const JoyGardenShowcase = dynamic(() => import("./JoyGardenShowcase").then((m) => m.JoyGardenShowcase), { ssr: false, loading: () => <ShowcaseLoadingFallback /> });

export const REGISTERED_SHOWCASE_SLUGS = [
  "silk-ribbon",
  "bustan-floral",
  "ward-rose",
  "velvet-atelier",
  "liwan-olive",
  "palace-gates",
  "lilac-lavender",
  "emerald-ekran",
  "diriyah-najdi",
  "pearl-zafaf",
  "crimson-opera-curtains",
  "moonlit-coast-wedding",
  "luxury-unboxing-wedding",
  "neon-city-wedding",
  "venue-story-wedding",
  "najdi-heritage-wedding",
  "saudi-pearl-palace-wedding",
  "chateaucore-princess",
  "starlit-fashion-birthday",
  "midnight-black-tie",
  "rooftop-after-dark",
  "pastel-space-mission",
  "safari-storybook",
  "winter-opera-gala",
  "winter-carousel-village",
  "alpine-winter-express",
  "rose-snow-city",
  "dream-carnival-birthday",
  "royal-midnight-wedding",
  "moonlight-garden-wedding",
  "celebration-joy",
  "saffron-mehfil",
  "newborn-prince-cradle",
  "newborn-princess-blossom",
  "newborn-celestial-moon",
  "newborn-royal-blue-reception",
  "newborn-blush-pram-reception",
  "newborn-pastel-table-welcome",
  "newborn-sage-cart-reception",
  "anime-eid-lanterns",
  "anime-kids-balloons",
  "anime-sea-captain",
  "anime-soccer-striker",
  "anime-ocean-coral",
  "anime-royal-princess",
  "anime-sky-hero",
  "anime-ninja-scroll",
  "anime-sakura-party",
  "spring-garden-story",
  "spring-garden-wedding",
  "pearl-palace-wedding",
  "celestial-blue-prince",
  "royal-rose-palace",
  "rose-pearl-princess",
  "royal-baby-oasis",
  "anime-sakura-festival",
  "anime-kids-adventure",
  "graduation-honors",
  "executive-summit",
  "leadership-majlis",
  "future-horizon",
  "royal-celebration-night",
  "joy-garden",
] as const;

export type RegisteredShowcaseSlug = (typeof REGISTERED_SHOWCASE_SLUGS)[number];

const REGISTERED_SHOWCASE_SET = new Set<string>(REGISTERED_SHOWCASE_SLUGS);

export function hasRegisteredShowcase(slug?: string | null): slug is RegisteredShowcaseSlug {
  if (!slug) return false;
  return REGISTERED_SHOWCASE_SET.has(slug.trim());
}

/**
 * Renders the exact bespoke showcase component registered for `slug`, wired to
 * normalized `InvitationRenderData`. Every template dynamically loads only its
 * own chunk (via `next/dynamic`) and receives real saved customer data,
 * including `customPhotoUrl` and `heroVideoUrl` overrides.
 */
export function RegisteredTemplateShowcase({
  slug,
  data,
  viewportMode = "mobile",
  defaultPaperMode = "dark",
  onToggleLocale,
  onRsvpConfirm,
}: UnifiedShowcaseRenderProps & { slug: string }) {
  const theme = findWeddingThemeOrNull(slug);
  const titleAr = theme?.nameAr || data.eventName || "";
  const titleEn = theme?.nameEn || data.eventNameEn || data.eventName || "";

  const headlineAr =
    data.eventName || (data.isPreview ? theme?.sampleCoupleAr || titleAr : "");
  const headlineEn =
    data.eventNameEn ||
    data.eventName ||
    (data.isPreview ? theme?.sampleCoupleEn || titleEn : "");

  const hostsAr = data.hostName || (data.isPreview ? theme?.sampleHostsAr || "" : "");
  const hostsEn =
    data.hostNameEn || data.hostName || (data.isPreview ? theme?.sampleHostsEn || "" : "");

  const poemAr = data.welcomeMessage || (data.isPreview ? theme?.poemAr || "" : "");
  const poemEn =
    data.welcomeMessageEn ||
    data.welcomeMessage ||
    (data.isPreview ? theme?.poemEn || "" : "");

  const venueAr = data.venue || (data.isPreview ? theme?.sampleVenueAr || "" : "");
  const venueEn =
    data.venueEn || data.venue || (data.isPreview ? theme?.sampleVenueEn || "" : "");

  const cityAr = data.city || undefined;
  const cityEn = data.cityEn || data.city || undefined;
  const eventDate = data.eventDate || "2027-06-15T20:00:00.000Z";
  const heroVideoUrl = data.customVideo || theme?.heroVideoUrl || null;
  const accentColor = data.accentColor || theme?.palette.primary || undefined;

  const baseProps = {
    titleAr,
    titleEn,
    headlineAr,
    headlineEn,
    hostsAr,
    hostsEn,
    poemAr,
    poemEn,
    venueAr,
    venueEn,
    cityAr,
    cityEn,
    eventDate,
    dateStrAr: data.dateStrAr || undefined,
    dateStrEn: data.dateStrEn || undefined,
    timeStrAr: data.timeStrAr || undefined,
    timeStrEn: data.timeStrEn || undefined,
    accentColor,
    customPhotoUrl: data.customPhoto || null,
    heroVideoUrl,
    fontFamilyCss: data.fontFamilyCss || undefined,
    locale: data.language,
    viewportMode,
    onToggleLocale,
    onRsvpConfirm,
  };

  switch (slug as RegisteredShowcaseSlug) {
    case "silk-ribbon":
      return <SilkRibbonAtelierShowcase {...baseProps} />;
    case "bustan-floral":
      return <BustanFloralStoryShowcase {...baseProps} />;
    case "ward-rose":
      return <WardRoseEditorialShowcase {...baseProps} />;
    case "velvet-atelier":
      return <VelvetAtelierNoirShowcase {...baseProps} />;
    case "liwan-olive":
      return <LiwanOliveHeritageShowcase {...baseProps} />;
    case "palace-gates":
      return <MihrabPalaceCeremonyShowcase {...baseProps} />;
    case "lilac-lavender":
      return <LilacDreamPavilionShowcase {...baseProps} />;
    case "emerald-ekran":
      return <EmeraldEkranShowcase {...baseProps} />;
    case "diriyah-najdi":
      return <DiriyahNajdiHeritageShowcase {...baseProps} />;
    case "pearl-zafaf":
      return <PearlZafafNoirShowcase {...baseProps} />;
    case "crimson-opera-curtains":
      return <CrimsonOperaCurtainsShowcase {...baseProps} />;
    case "moonlit-coast-wedding":
      return <MoonlitCoastWeddingShowcase {...baseProps} />;
    case "luxury-unboxing-wedding":
      return <LuxuryUnboxingWeddingShowcase {...baseProps} />;
    case "neon-city-wedding":
      return <NeonCityWeddingShowcase {...baseProps} />;
    case "venue-story-wedding":
      return <VenueStoryWeddingShowcase {...baseProps} />;
    case "najdi-heritage-wedding":
      return <NajdiHeritageWeddingShowcase {...baseProps} />;
    case "saudi-pearl-palace-wedding":
      return <SaudiPearlPalaceWeddingShowcase {...baseProps} />;
    case "chateaucore-princess":
      return (
        <ChateaucorePrincessShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
          dressCodeAr={data.dressCodeAr || undefined}
          dressCodeEn={data.dressCodeEn || undefined}
          notesAr={data.notesAr || undefined}
          notesEn={data.notesEn || undefined}
        />
      );
    case "starlit-fashion-birthday":
      return (
        <StarlitFashionBirthdayShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
        />
      );
    case "midnight-black-tie":
      return (
        <MidnightBlackTieShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
          dressCodeAr={data.dressCodeAr || undefined}
          dressCodeEn={data.dressCodeEn || undefined}
        />
      );
    case "rooftop-after-dark":
      return (
        <RooftopAfterDarkShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
          dressCodeAr={data.dressCodeAr || undefined}
          dressCodeEn={data.dressCodeEn || undefined}
        />
      );
    case "pastel-space-mission":
      return (
        <PastelSpaceMissionShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
        />
      );
    case "safari-storybook":
      return (
        <SafariStorybookShowcase
          {...baseProps}
          ageLabelAr={data.ageLabelAr || undefined}
          ageLabelEn={data.ageLabelEn || undefined}
        />
      );
    case "winter-opera-gala":
      return (
        <WinterOperaGalaShowcase
          {...baseProps}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "winter-carousel-village":
      return (
        <WinterCarouselVillageShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          birthdayNameProp={data.birthdayName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "alpine-winter-express":
      return (
        <AlpineWinterExpressShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          birthdayNameProp={data.birthdayName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "rose-snow-city":
      return (
        <RoseSnowCityShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          birthdayNameProp={data.birthdayName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "dream-carnival-birthday":
      return (
        <DreamCarnivalBirthdayShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          birthdayNameProp={data.birthdayName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "royal-midnight-wedding":
      return (
        <RoyalMidnightWeddingShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "moonlight-garden-wedding":
      return (
        <MoonlightGardenWeddingShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "celebration-joy":
      return (
        <ButterflyBloomShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          birthdayNameProp={data.birthdayName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "saffron-mehfil":
      return (
        <ArabianHennaNightShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          brideNameProp={data.brideName}
          groomNameProp={data.groomName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          dressCodeAr={data.dressCodeAr}
          dressCodeEn={data.dressCodeEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-prince-cradle":
      return (
        <LittleAviatorShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-princess-blossom":
      return (
        <SwanLullabyShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-celestial-moon":
      return (
        <NajmDarnaShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-royal-blue-reception":
      return (
        <BalloonAdventureShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-blush-pram-reception":
      return (
        <BabyBoutiqueShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-pastel-table-welcome":
      return (
        <SweetArrivalShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "newborn-sage-cart-reception":
      return (
        <LittleSafariShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-eid-lanterns":
      return (
        <EidWonderlandShowcase
          {...baseProps}
          mapUrl={data.mapUrl || undefined}
          timezone={data.timezone || undefined}
          guestNameProp={data.guestName || undefined}
          closingMessageAr={data.closingMessage || undefined}
          closingMessageEn={data.closingMessageEn || undefined}
          notesAr={data.notesAr || undefined}
          notesEn={data.notesEn || undefined}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-kids-balloons":
      return (
        <LittleStarsCinemaShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-sea-captain":
      return (
        <GrandPrixBirthdayShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-soccer-striker":
      return (
        <StarStudioShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          ageLabelAr={data.ageLabelAr}
          ageLabelEn={data.ageLabelEn}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-ocean-coral":
      return (
        <LittleChefShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-royal-princess":
      return (
        <DinoExpeditionShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-sky-hero":
      return (
        <LittleArtistShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-ninja-scroll":
      return (
        <OrbitOneShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "anime-sakura-party":
      return (
        <SecretFileShowcase
          {...baseProps}
          mapUrl={data.mapUrl}
          timezone={data.timezone}
          guestNameProp={data.guestName}
          closingMessageAr={data.closingMessage}
          closingMessageEn={data.closingMessageEn}
          notesAr={data.notesAr}
          notesEn={data.notesEn}
          isPreview={data.isPreview}
          storageScope={
            data.invitationId || data.eventSlug || (data.isPreview ? "preview" : "live")
          }
          disableLocalDraftOverwrite={!data.isPreview && Boolean(data.eventId || data.eventSlug)}
        />
      );
    case "spring-garden-story":
      return <SpringGardenStoryShowcase {...baseProps} />;
    case "spring-garden-wedding":
      return <SpringGardenWeddingShowcase {...baseProps} />;
    case "pearl-palace-wedding":
      return <PearlPalaceWeddingShowcase {...baseProps} />;
    case "celestial-blue-prince":
      return <CelestialBluePrinceShowcase {...baseProps} />;
    case "royal-rose-palace":
      return <RoyalRosePalaceShowcase {...baseProps} />;
    case "rose-pearl-princess":
      return <RosePearlPrincessShowcase {...baseProps} />;
    case "royal-baby-oasis":
      return <RoyalBabyOasisShowcase {...baseProps} />;
    case "anime-sakura-festival":
      return (
        <AnimeSakuraFestivalShowcase
          {...baseProps}
          defaultPaperMode={defaultPaperMode === "ivory" ? "sakura" : "moonlight"}
        />
      );
    case "anime-kids-adventure":
      return (
        <AnimeKidsAdventureShowcase
          {...baseProps}
          defaultPaperMode={defaultPaperMode === "ivory" ? "sky" : "night"}
        />
      );
    case "graduation-honors":
      return (
        <GraduationHonorsShowcase
          titleAr={baseProps.titleAr}
          titleEn={baseProps.titleEn}
          headlineAr={baseProps.headlineAr}
          headlineEn={baseProps.headlineEn}
          hostsAr={baseProps.hostsAr}
          hostsEn={baseProps.hostsEn}
          poemAr={baseProps.poemAr}
          poemEn={baseProps.poemEn}
          venueAr={baseProps.venueAr}
          venueEn={baseProps.venueEn}
          cityAr={baseProps.cityAr}
          cityEn={baseProps.cityEn}
          eventDate={baseProps.eventDate}
          dateStrAr={baseProps.dateStrAr}
          dateStrEn={baseProps.dateStrEn}
          accentColor={baseProps.accentColor}
          customPhotoUrl={baseProps.customPhotoUrl}
          fontFamilyCss={baseProps.fontFamilyCss}
          defaultPaperMode={defaultPaperMode}
          locale={baseProps.locale}
          viewportMode={baseProps.viewportMode}
          onToggleLocale={baseProps.onToggleLocale}
          onRsvpConfirm={baseProps.onRsvpConfirm}
        />
      );
    case "executive-summit":
      return (
        <ExecutiveSummitShowcase
          titleAr={baseProps.titleAr}
          titleEn={baseProps.titleEn}
          headlineAr={baseProps.headlineAr}
          headlineEn={baseProps.headlineEn}
          hostsAr={baseProps.hostsAr}
          hostsEn={baseProps.hostsEn}
          poemAr={baseProps.poemAr}
          poemEn={baseProps.poemEn}
          venueAr={baseProps.venueAr}
          venueEn={baseProps.venueEn}
          cityAr={baseProps.cityAr}
          cityEn={baseProps.cityEn}
          eventDate={baseProps.eventDate}
          dateStrAr={baseProps.dateStrAr}
          dateStrEn={baseProps.dateStrEn}
          accentColor={baseProps.accentColor}
          customPhotoUrl={baseProps.customPhotoUrl}
          fontFamilyCss={baseProps.fontFamilyCss}
          defaultPaperMode={defaultPaperMode}
          locale={baseProps.locale}
          viewportMode={baseProps.viewportMode}
          onToggleLocale={baseProps.onToggleLocale}
          onRsvpConfirm={baseProps.onRsvpConfirm}
        />
      );
    case "leadership-majlis":
      return (
        <LeadershipMajlisShowcase
          {...baseProps}
          defaultPaperMode={defaultPaperMode}
        />
      );
    case "future-horizon":
      return (
        <FutureHorizonShowcase
          titleAr={baseProps.titleAr}
          titleEn={baseProps.titleEn}
          headlineAr={baseProps.headlineAr}
          headlineEn={baseProps.headlineEn}
          hostsAr={baseProps.hostsAr}
          hostsEn={baseProps.hostsEn}
          descAr={baseProps.poemAr}
          descEn={baseProps.poemEn}
          venueAr={baseProps.venueAr}
          venueEn={baseProps.venueEn}
          cityAr={baseProps.cityAr}
          cityEn={baseProps.cityEn}
          eventDate={baseProps.eventDate}
          dateStrAr={baseProps.dateStrAr}
          dateStrEn={baseProps.dateStrEn}
          timeStrAr={baseProps.timeStrAr}
          timeStrEn={baseProps.timeStrEn}
          accentColor={baseProps.accentColor}
          customPhotoUrl={baseProps.customPhotoUrl}
          heroVideoUrl={baseProps.heroVideoUrl}
          fontFamilyCss={baseProps.fontFamilyCss}
          defaultPaperMode={defaultPaperMode === "ivory" ? "silver" : "dark"}
          locale={baseProps.locale}
          viewportMode={baseProps.viewportMode}
          onToggleLocale={baseProps.onToggleLocale}
          onRsvpConfirm={baseProps.onRsvpConfirm}
        />
      );
    case "royal-celebration-night":
      return (
        <RoyalCelebrationNightShowcase
          {...baseProps}
          defaultPaperMode={defaultPaperMode}
        />
      );
    case "joy-garden":
      return (
        <JoyGardenShowcase
          {...baseProps}
          defaultPaperMode={defaultPaperMode === "ivory" ? "ivory" : "sage"}
        />
      );
    default:
      return null;
  }
}
