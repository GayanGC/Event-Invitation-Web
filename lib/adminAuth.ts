import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function requireAdminSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      session: null,
    };
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN") {
    return {
      error: NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 }),
      session: null,
    };
  }
  return { error: null, session };
}
