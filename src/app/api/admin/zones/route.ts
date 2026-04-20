import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { setZoneState } from "@/lib/zoneStore";

export const runtime = "nodejs";

const UpdateSchema = z.object({
  stadiumId: z.string().min(1).optional(),
  id: z.string().min(1),
  crowdLevel: z.enum(["low", "medium", "high", "unknown"]),
  waitTimeMin: z.number().int().min(0).max(240).nullable(),
});

async function assertAdmin() {
  const { userId } = await auth();
  if (!userId) return false;

  const allow = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (allow.length === 0) return true;

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const emails = user.emailAddresses.map((e) => e.emailAddress.toLowerCase());
  return emails.some((e) => allow.includes(e));
}

export async function PATCH(req: Request) {
  const ok = await assertAdmin();
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const json = await req.json().catch(() => null);
  const parsed = UpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const updated = await setZoneState(parsed.data);
  return NextResponse.json({ ok: true, updated });
}

