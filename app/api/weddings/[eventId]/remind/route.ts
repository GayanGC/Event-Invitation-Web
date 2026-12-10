import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";
import { sendEventReminderEmail } from "@/lib/email";

export async function POST(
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

    const acceptedGuests = await GuestInvite.find({
      event: eventId,
      rsvpStatus: "accepted",
      email: { $exists: true, $ne: "" },
    }).lean();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const formattedDate = new Date(event.eventDate).toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );

    let sentCount = 0;
    for (const guest of acceptedGuests) {
      if (!guest.email) continue;
      await sendEventReminderEmail({
        guestName: guest.guestName,
        guestEmail: guest.email,
        eventTitle: event.title,
        eventDate: formattedDate,
        venueName: event.venueName,
        inviteUrl: `${appUrl}/invite/${guest.token}`,
      });
      sentCount++;
    }

    return NextResponse.json({
      message: `Sent reminders to ${sentCount} confirmed guest(s).`,
      sentCount,
    });
  } catch (error) {
    console.error("[POST /api/weddings/[eventId]/remind]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
