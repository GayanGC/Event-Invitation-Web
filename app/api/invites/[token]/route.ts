import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";
import { generateQRCodeDataUrl } from "@/lib/qrcode";
import { sendRsvpConfirmationEmail } from "@/lib/email";

const rsvpSchema = z.object({
  rsvpStatus: z.enum(["accepted", "declined"]),
  adultsCount: z.number().int().min(0).max(20),
  kidsCount: z.number().int().min(0).max(20),
  vegCount: z.number().int().min(0).max(20).optional(),
  nonVegCount: z.number().int().min(0).max(20).optional(),
  dietaryNotes: z.string().max(500).optional(),
  preferredLanguage: z.enum(["en", "si", "ta"]).optional(),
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
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    await connectDB();

    const invite = await GuestInvite.findOneAndUpdate(
      { token },
      {
        $set: {
          isOpened: true,
        },
        $setOnInsert: {},
      },
      { new: true }
    );
    if (!invite) {
      return NextResponse.json(
        { error: "Invitation not found" },
        { status: 404 }
      );
    }
    if (!invite.openedAt) {
      invite.openedAt = new Date();
      await invite.save();
    }
    const inviteObj = invite.toObject();

    const event = await WeddingEvent.findById(invite.event).lean();
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const qrDataUrl =
      inviteObj.rsvpStatus === "accepted"
        ? await generateQRCodeDataUrl(
            JSON.stringify({
              token: inviteObj.token,
              eventId: event._id.toString(),
              guestName: inviteObj.guestName,
              verifyUrl: `${appUrl}/dashboard/${event._id.toString()}?checkin=${inviteObj.token}`,
            })
          )
        : null;

    const wishes = event.wishesWallEnabled
      ? await getEventWishes(event._id.toString())
      : [];

    const hasThemeAudio = fs.existsSync(
      path.join(process.cwd(), "public/assets/audio/wedding-theme.mp3")
    );

    return NextResponse.json({
      invite: {
        ...inviteObj,
        _id: inviteObj._id.toString(),
        event: inviteObj.event.toString(),
      },
      event: {
        ...event,
        _id: event._id.toString(),
        host: event.host.toString(),
      },
      qrDataUrl,
      wishes,
      musicUrl: hasThemeAudio ? "/assets/audio/wedding-theme.mp3" : null,
    });
  } catch (error) {
    console.error("[GET /api/invites/[token]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    await connectDB();

    const invite = await GuestInvite.findOne({ token });
    if (!invite) {
      return NextResponse.json(
        { error: "Invitation not found" },
        { status: 404 }
      );
    }

    const event = await WeddingEvent.findById(invite.event).lean();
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
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid RSVP data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const totalRequested = data.adultsCount + data.kidsCount;
    if (data.rsvpStatus === "accepted") {
      if (data.adultsCount < 1) {
        return NextResponse.json(
          { error: "At least 1 adult is required when accepting." },
          { status: 400 }
        );
      }
      if (totalRequested > invite.maxGuests) {
        return NextResponse.json(
          {
            error: `Total guests cannot exceed your allocated seats of ${invite.maxGuests}.`,
          },
          { status: 400 }
        );
      }
    }

    invite.rsvpStatus = data.rsvpStatus;
    invite.adultsCount = data.rsvpStatus === "accepted" ? data.adultsCount : 0;
    invite.kidsCount = data.rsvpStatus === "accepted" ? data.kidsCount : 0;
    if (data.rsvpStatus === "accepted") {
      invite.vegCount = data.vegCount ?? 0;
      invite.nonVegCount = data.nonVegCount ?? data.adultsCount + data.kidsCount;
    } else {
      invite.vegCount = 0;
      invite.nonVegCount = 0;
    }
    invite.dietaryNotes = data.dietaryNotes ?? "";
    if (data.preferredLanguage) {
      invite.preferredLanguage = data.preferredLanguage;
    }
    if (data.barPreferences) {
      invite.barPreferences = data.barPreferences;
    }
    if (data.wishMessage && data.wishMessage.trim().length > 0) {
      invite.wishMessage = data.wishMessage.trim();
      invite.wishSubmittedAt = new Date();
    }
    invite.respondedAt = new Date();

    await invite.save();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteUrl = `${appUrl}/invite/${invite.token}`;

    const qrDataUrl =
      invite.rsvpStatus === "accepted"
        ? await generateQRCodeDataUrl(
            JSON.stringify({
              token: invite.token,
              eventId: event._id.toString(),
              guestName: invite.guestName,
              verifyUrl: `${appUrl}/dashboard/${event._id.toString()}?checkin=${invite.token}`,
            })
          )
        : null;

    if (invite.rsvpStatus === "accepted" && invite.email) {
      await sendRsvpConfirmationEmail({
        guestName: invite.guestName,
        guestEmail: invite.email,
        eventTitle: event.title,
        eventDate: new Date(event.eventDate).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        venueName: event.venueName,
        adultsCount: invite.adultsCount,
        kidsCount: invite.kidsCount,
        inviteUrl,
        qrDataUrl: qrDataUrl ?? undefined,
      });
    }

    const wishes = event.wishesWallEnabled
      ? await getEventWishes(event._id.toString())
      : [];

    return NextResponse.json({
      message: "RSVP saved successfully",
      invite: {
        ...invite.toObject(),
        _id: invite._id.toString(),
        event: invite.event.toString(),
      },
      qrDataUrl,
      wishes,
    });
  } catch (error) {
    console.error("[POST /api/invites/[token]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
