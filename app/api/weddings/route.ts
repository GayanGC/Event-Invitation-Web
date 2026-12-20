import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent, { type ThemePreset } from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";
import { getDefaultPresetForCategory, resolveThemeConfig } from "@/lib/themes";
import { CATEGORY_DEFAULTS } from "@/lib/i18n";

const coverPhotoSchema = z
  .string()
  .max(225000, "Cover photo payload must be under 220 KB")
  .refine(
    (val) =>
      val === "" ||
      /^https:\/\/.+/i.test(val) ||
      /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/i.test(val),
    "Invalid cover photo URL or image format"
  );

const createWeddingSchema = z.object({
  eventType: z.enum(["WEDDING", "PARTY", "GET_TOGETHER"]).optional(),
  title: z.string().trim().min(2).max(200),
  hostName: z.string().trim().max(120).optional(),
  brideName: z.string().trim().max(100).optional(),
  groomName: z.string().trim().max(100).optional(),
  eventDate: z.string().min(1),
  eventTime: z.string().trim().optional(),
  venueName: z.string().trim().min(1).max(200),
  venueAddress: z.string().trim().optional(),
  venueMapUrl: z.string().trim().optional(),
  defaultLanguage: z.enum(["en", "si", "ta"]).optional(),
  templateId: z.string().trim().max(100).optional(),
  themePreset: z.string().trim().max(60).optional(),
  frameStyle: z.enum(["FLORAL_ARCH", "ROYAL_FILIGREE", "FESTIVE_SPARKLE", "MINIMAL_GOLD"]).optional(),
  fontStyle: z.enum(["CALLIGRAPHY", "ROYAL_SERIF", "MODERN_CHIC"]).optional(),
  illustrationType: z.enum(["AUTO", "KANDYAN_COUPLE", "FLORAL_RINGS", "CHAMPAGNE_TOAST", "REUNION_CREST", "NONE"]).optional(),
  themeColor: z.string().trim().max(30).optional(),
  accentColor: z.string().trim().max(30).optional(),
  customBgColor: z.string().trim().max(30).optional(),
  customAccentColor: z.string().trim().max(30).optional(),
  dressCode: z.string().trim().max(120).optional(),
  coverPhotoUrl: coverPhotoSchema.optional(),
  musicMood: z.enum(["NONE", "ROMANTIC_PIANO", "KANDYAN_INSTRUMENTAL", "LOUNGE_CELEBRATION"]).optional(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const events = await WeddingEvent.find({ host: session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    const eventIds = events.map((e) => e._id);
    const guestStats = await GuestInvite.aggregate([
      { $match: { event: { $in: eventIds } } },
      {
        $group: {
          _id: "$event",
          totalInvites: { $sum: 1 },
          accepted: {
            $sum: { $cond: [{ $eq: ["$rsvpStatus", "accepted"] }, 1, 0] },
          },
          declined: {
            $sum: { $cond: [{ $eq: ["$rsvpStatus", "declined"] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ["$rsvpStatus", "pending"] }, 1, 0] },
          },
          totalAdults: {
            $sum: {
              $cond: [{ $eq: ["$rsvpStatus", "accepted"] }, "$adultsCount", 0],
            },
          },
          totalKids: {
            $sum: {
              $cond: [{ $eq: ["$rsvpStatus", "accepted"] }, "$kidsCount", 0],
            },
          },
        },
      },
    ]);

    const statsMap = new Map(
      guestStats.map((s) => [s._id.toString(), s])
    );

    const enriched = events.map((ev) => ({
      ...ev,
      _id: ev._id.toString(),
      host: ev.host.toString(),
      stats: statsMap.get(ev._id.toString()) ?? {
        totalInvites: 0,
        accepted: 0,
        declined: 0,
        pending: 0,
        totalAdults: 0,
        totalKids: 0,
      },
    }));

    return NextResponse.json({ events: enriched });
  } catch (error) {
    console.error("[GET /api/weddings]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const body = await req.json();
    const parsed = createWeddingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid event data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const eventType = data.eventType ?? "WEDDING";
    const defaultPreset = getDefaultPresetForCategory(eventType);
    const chosenPreset = (data.themePreset || defaultPreset) as ThemePreset;
    const theme = resolveThemeConfig(chosenPreset);

    const event = await WeddingEvent.create({
      host: session.user.id,
      eventType,
      title: data.title,
      hostName: data.hostName || "",
      brideName: data.brideName || "",
      groomName: data.groomName || "",
      eventDate: new Date(data.eventDate),
      eventTime: data.eventTime || "10:30 AM",
      venueName: data.venueName,
      venueAddress: data.venueAddress || "",
      venueMapUrl: data.venueMapUrl || "",
      defaultLanguage: data.defaultLanguage || "en",
      templateId: data.templateId || "",
      themePreset: chosenPreset,
      frameStyle: data.frameStyle || "ROYAL_FILIGREE",
      fontStyle: data.fontStyle || "CALLIGRAPHY",
      illustrationType: data.illustrationType || "AUTO",
      themeColor: data.themeColor || theme.themeColor,
      accentColor: data.accentColor || theme.accentColor,
      customBgColor: data.customBgColor || "",
      customAccentColor: data.customAccentColor || "",
      dressCode: data.dressCode || "",
      coverPhotoUrl: data.coverPhotoUrl || "",
      musicMood: data.musicMood || "NONE",
      customMessage: CATEGORY_DEFAULTS[eventType].message,
      planTier: "FREE_PREVIEW",
      status: "published",
    });

    return NextResponse.json(
      {
        message: "Wedding event created successfully",
        event: {
          ...event.toObject(),
          _id: event._id.toString(),
          host: event.host.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/weddings]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
