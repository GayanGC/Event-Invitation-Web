import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";
import { generateQRCodeDataUrl } from "@/lib/qrcode";
import { sendRsvpConfirmationEmail } from "@/lib/email";

const publicRsvpSchema = z.object({
  guestName: z.string().trim().min(1, "Your name is required").max(120),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional(),
  side: z.enum(["bride", "groom", "both"]).optional(),
  preferredLanguage: z.enum(["en", "si", "ta"]).optional(),
  rsvpStatus: z.enum(["accepted", "declined"]),
  adultsCount: z.number().int().min(0).max(20),
  kidsCount: z.number().int().min(0).max(20),
  vegCount: z.number().int().min(0).max(20).optional(),
  nonVegCount: z.number().int().min(0).max(20).optional(),
  dietaryNotes: z.string().max(500).optional(),
  barPreferences: z
    .object({
      whiskey: z.number().int().min(0).max(20),
      wine: z.number().int().min(0).max(20),
      beer: z.number().int().min(0).max(20),
      mocktails: z.number().int().min(0).max(20),
    })
    .optional(),
  wishMessage: z.string().max(1000).optional(),
});

async function getEventWishes(eventId: string) {
  const wishes = await GuestInvite.find({
    event: eventId,
    wishMessage: { $exists: true, $ne: "" },
  })
    .select("guestName wishMessage wishPinned wishSubmittedAt side")
    .sort({ wishPinned: -1, wishSubmittedAt: -1 })
    .limit(50)
    .lean();

  return wishes.map((w) => ({
    _id: w._id.toString(),
    guestName: w.guestName,
    wishMessage: w.wishMessage ?? "",
    wishPinned: Boolean(w.wishPinned),
    wishSubmittedAt: w.wishSubmittedAt ?? null,
    side: w.side,
  }));
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await context.params;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    await connectDB();

    const event = await WeddingEvent.findById(eventId).lean();
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const wishes = event.wishesWallEnabled
      ? await getEventWishes(event._id.toString())
      : [];

    const hasThemeAudio = fs.existsSync(
      path.join(process.cwd(), "public/assets/audio/wedding-theme.mp3")
    );

    return NextResponse.json({
      event: {
        ...event,
        _id: event._id.toString(),
        host: event.host.toString(),
      },
      wishes,
      musicUrl: hasThemeAudio ? "/assets/audio/wedding-theme.mp3" : null,
    });
  } catch (error) {
    console.error("[GET /api/invites/event/[eventId]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await context.params;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    await connectDB();

    const event = await WeddingEvent.findById(eventId).lean();
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    if ((event.planTier ?? "FREE_PREVIEW") !== "CARD_AND_DASHBOARD") {
      return NextResponse.json(
        { error: "RSVP is not enabled for this invitation package" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = publicRsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid RSVP data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const token = crypto.randomBytes(12).toString("hex");
    const totalParty =
      data.rsvpStatus === "accepted"
        ? Math.max(1, data.adultsCount + data.kidsCount)
        : 1;
    const inviteTier =
      totalParty === 1 ? "SINGLE" : totalParty === 2 ? "COUPLE" : "FULL_FAMILY";

    const guest = await GuestInvite.create({
      event: event._id,
      token,
      guestName: data.guestName,
      email: data.email || "",
      phone: data.phone || "",
      side: data.side || "both",
      preferredLanguage: data.preferredLanguage || event.defaultLanguage || "en",
      inviteTier,
      maxGuests: Math.max(6, totalParty),
      isOpened: true,
      openedAt: new Date(),
      rsvpStatus: data.rsvpStatus,
      adultsCount: data.rsvpStatus === "accepted" ? data.adultsCount : 0,
      kidsCount: data.rsvpStatus === "accepted" ? data.kidsCount : 0,
      vegCount: data.rsvpStatus === "accepted" ? data.vegCount ?? 0 : 0,
      nonVegCount:
        data.rsvpStatus === "accepted"
          ? data.nonVegCount ?? data.adultsCount + data.kidsCount
          : 0,
      dietaryNotes: data.dietaryNotes ?? "",
      barPreferences: data.barPreferences ?? {
        whiskey: 0,
        wine: 0,
        beer: 0,
        mocktails: 0,
      },
      wishMessage: data.wishMessage?.trim() ?? "",
      wishSubmittedAt:
        data.wishMessage && data.wishMessage.trim().length > 0
          ? new Date()
          : undefined,
      respondedAt: new Date(),
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteUrl = `${appUrl}/invite/${guest.token}`;

    const qrDataUrl =
      guest.rsvpStatus === "accepted"
        ? await generateQRCodeDataUrl(
            JSON.stringify({
              token: guest.token,
              eventId: event._id.toString(),
              guestName: guest.guestName,
              verifyUrl: `${appUrl}/dashboard/${event._id.toString()}?checkin=${guest.token}`,
            })
          )
        : null;

    if (guest.rsvpStatus === "accepted" && guest.email) {
      await sendRsvpConfirmationEmail({
        guestName: guest.guestName,
        guestEmail: guest.email,
        eventTitle: event.title,
        eventDate: new Date(event.eventDate).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        venueName: event.venueName,
        adultsCount: guest.adultsCount,
        kidsCount: guest.kidsCount,
        inviteUrl,
        qrDataUrl: qrDataUrl ?? undefined,
      });
    }

    const wishes = event.wishesWallEnabled
      ? await getEventWishes(event._id.toString())
      : [];

    return NextResponse.json(
      {
        message: "RSVP created successfully",
        invite: {
          ...guest.toObject(),
          _id: guest._id.toString(),
          event: guest.event.toString(),
        },
        qrDataUrl,
        wishes,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/invites/event/[eventId]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
