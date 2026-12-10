import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent from "@/models/WeddingEvent";
import GuestInvite from "@/models/GuestInvite";

export async function PATCH(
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
    const nextPinned =
      typeof body.wishPinned === "boolean"
        ? body.wishPinned
        : !invite.wishPinned;

    invite.wishPinned = nextPinned;
    await invite.save();

    return NextResponse.json({
      message: nextPinned ? "Wish pinned" : "Wish unpinned",
      wishPinned: invite.wishPinned,
    });
  } catch (error) {
    console.error("[PATCH /api/invites/[token]/wish]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
