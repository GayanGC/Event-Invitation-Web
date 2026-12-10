import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/models/Event";

/**
 * GET /api/events
 * List public events (supports ?page=1&limit=12 pagination)
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "12", 10));
    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      Event.find({ isPublic: true, status: "published" })
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(limit)
        .populate("host", "name avatarUrl")
        .lean(),
      Event.countDocuments({ isPublic: true, status: "published" }),
    ]);

    return NextResponse.json({
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[GET /api/events]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/events
 * Create a new event.
 *
 * Body: { title, description, startDate, location, ... }
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const {
      title,
      description,
      startDate,
      endDate,
      timezone,
      location,
      maxAttendees,
      tags,
      isPublic,
      hostId, // TODO: derive from authenticated session
    } = body;

    // Basic validation
    if (!title || !description || !startDate || !hostId) {
      return NextResponse.json(
        { error: "title, description, startDate, and hostId are required" },
        { status: 400 }
      );
    }

    // Generate slug from title
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug}-${Date.now()}`;

    const event = await Event.create({
      title,
      description,
      startDate,
      endDate,
      timezone: timezone ?? "UTC",
      location,
      host: hostId,
      maxAttendees,
      tags: tags ?? [],
      isPublic: isPublic ?? true,
      slug,
    });

    return NextResponse.json(
      { message: "Event created successfully", event },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/events]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
