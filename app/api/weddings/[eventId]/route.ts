import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";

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
      event: {
        ...event,
        _id: event._id.toString(),
        host: event.host.toString(),
      },
      guests: guests.map((g) => ({
        ...g,
        _id: g._id.toString(),
        event: g.event.toString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/weddings/[eventId]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    const body = await req.json();
    const allowedFields = [
      "eventType",
      "title",
      "hostName",
      "brideName",
      "groomName",
      "eventDate",
      "eventTime",
      "venueName",
      "venueAddress",
      "venueMapUrl",
      "coverImage",
      "coverPhotoUrl",
      "illustrationType",
      "musicMood",
      "themePreset",
      "themeColor",
      "accentColor",
      "fontStyle",
      "frameStyle",
      "dressCode",
      "customBgColor",
      "customAccentColor",
      "templateId",
      "defaultLanguage",
      "customMessage",
      "pricing",
      "barPlanner",
      "wishesWallEnabled",
      "status",
    ] as const;

    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        if (key === "coverPhotoUrl") {
          const val = String(body[key]);
          const valid =
            val === "" ||
            /^https:\/\/.+/i.test(val) ||
            /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/i.test(val);
          if (!valid || val.length > 225000) {
            return NextResponse.json(
              { error: "Invalid or oversized cover photo (max 220 KB)" },
              { status: 400 }
            );
          }
          updates[key] = val;
        } else {
          updates[key] =
            key === "eventDate" ? new Date(String(body[key])) : body[key];
        }
      }
    }

    const updated = await WeddingEvent.findOneAndUpdate(
      { _id: eventId, host: session.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Wedding event updated",
      event: {
        ...updated,
        _id: updated._id.toString(),
        host: updated.host.toString(),
      },
    });
  } catch (error) {
    console.error("[PATCH /api/weddings/[eventId]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const deleted = await WeddingEvent.findOneAndDelete({
      _id: eventId,
      host: session.user.id,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    await GuestInvite.deleteMany({ event: eventId });

    return NextResponse.json({ message: "Wedding event deleted" });
  } catch (error) {
    console.error("[DELETE /api/weddings/[eventId]]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
