import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";
import { sendGuestInviteEmail } from "@/lib/email";

const addGuestSchema = z.object({
  guestName: z.string().trim().min(1, "Guest name is required").max(120),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().optional(),
  side: z.enum(["bride", "groom", "both"]).optional(),
  preferredLanguage: z.enum(["en", "si", "ta"]).optional(),
  inviteTier: z.enum(["SINGLE", "COUPLE", "FULL_FAMILY"]).optional(),
  maxGuests: z.number().int().min(1).max(20).optional(),
  sendEmail: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { eventId } = await context.params;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    await connectDB();

    const event = await WeddingEvent.findOne({
      _id: eventId,
      host: session.user.id,
    }).lean();

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const guests = await GuestInvite.find({ event: eventId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      guests: guests.map((g) => ({
        ...g,
        _id: g._id.toString(),
        event: g.event.toString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/weddings/[eventId]/guests]", error);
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
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { eventId } = await context.params;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    await connectDB();

    const event = await WeddingEvent.findOne({
      _id: eventId,
      host: session.user.id,
    }).lean();

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = addGuestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid guest data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const token = crypto.randomBytes(12).toString("hex");
    const tierDefaults: Record<"SINGLE" | "COUPLE" | "FULL_FAMILY", number> = {
      SINGLE: 1,
      COUPLE: 2,
      FULL_FAMILY: 6,
    };
    const inviteTier = data.inviteTier ?? "COUPLE";

    const guest = await GuestInvite.create({
      event: eventId,
      token,
      guestName: data.guestName,
      email: data.email || "",
      phone: data.phone || "",
      side: data.side || "both",
      preferredLanguage: data.preferredLanguage || event.defaultLanguage || "en",
      inviteTier,
      maxGuests: data.maxGuests ?? tierDefaults[inviteTier],
      inviteSentAt: data.sendEmail && data.email ? new Date() : undefined,
    });

    if (data.sendEmail && data.email) {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const inviteUrl = `${appUrl}/invite/${guest.token}`;
      await sendGuestInviteEmail({
        guestName: guest.guestName,
        guestEmail: data.email,
        eventTitle: event.title,
        brideName: event.brideName,
        groomName: event.groomName,
        eventDate: new Date(event.eventDate).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        venueName: event.venueName,
        inviteUrl,
      });
    }

    return NextResponse.json(
      {
        message: "Guest invite created",
        guest: {
          ...guest.toObject(),
          _id: guest._id.toString(),
          event: guest.event.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/weddings/[eventId]/guests]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
