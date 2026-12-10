import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { token } = await context.params;
    await connectDB();

    const invite = await GuestInvite.findOne({ token });
    if (!invite) {
      return NextResponse.json(
        { error: "Guest invite not found" },
        { status: 404 }
      );
    }

    const event = await WeddingEvent.findOne({
      _id: invite.event,
      host: session.user.id,
    }).lean();

    if (!event) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const nextCheckedIn =
      typeof body.checkedIn === "boolean" ? body.checkedIn : !invite.checkedIn;

    invite.checkedIn = nextCheckedIn;
    invite.checkedInAt = nextCheckedIn ? new Date() : undefined;
    await invite.save();

    return NextResponse.json({
      message: nextCheckedIn ? "Guest checked in" : "Check-in reverted",
      guest: {
        ...invite.toObject(),
        _id: invite._id.toString(),
        event: invite.event.toString(),
      },
    });
  } catch (error) {
    console.error("[POST /api/invites/[token]/checkin]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
