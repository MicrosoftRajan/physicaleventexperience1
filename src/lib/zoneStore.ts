import admin from "firebase-admin";
import { z } from "zod";

import { DEFAULT_ZONE_STATE, type CrowdLevel, type ZoneState, ZONES } from "@/lib/zones";
import { DEFAULT_STADIUM_ID } from "@/lib/stadiums";

const ZoneStateSchema = z.object({
  crowdLevel: z.enum(["low", "medium", "high", "unknown"]),
  waitTimeMin: z.number().int().min(0).max(240).nullable(),
  updatedAtMs: z.number().int().nonnegative(),
});

function hasFirebaseEnv() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

function getAdminApp() {
  if (!hasFirebaseEnv()) return null;

  if (admin.apps.length > 0) return admin.app();

  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as any;
const memoryStore: Map<string, ZoneState> = g.__crowdflowMemoryStore ?? new Map();
g.__crowdflowMemoryStore = memoryStore;

async function firestoreGetAll(stadiumId: string): Promise<Record<string, ZoneState>> {
  const app = getAdminApp();
  if (!app) throw new Error("Firebase not configured");
  const db = admin.firestore();

  const snap = await db.collection("stadiums").doc(stadiumId).collection("zones").get();
  const states: Record<string, ZoneState> = {};

  for (const doc of snap.docs) {
    const parsed = ZoneStateSchema.safeParse(doc.data());
    if (parsed.success) states[doc.id] = parsed.data;
  }

  return states;
}

async function firestoreSet(stadiumId: string, id: string, state: ZoneState): Promise<void> {
  const app = getAdminApp();
  if (!app) throw new Error("Firebase not configured");
  const db = admin.firestore();
  await db.collection("stadiums").doc(stadiumId).collection("zones").doc(id).set(state, { merge: true });
}

function memoryGetAll(stadiumId: string): Record<string, ZoneState> {
  const out: Record<string, ZoneState> = {};
  for (const z of ZONES) {
    const key = `${stadiumId}:${z.id}`;
    out[z.id] = memoryStore.get(key) ?? DEFAULT_ZONE_STATE;
  }
  return out;
}

function memorySet(stadiumId: string, id: string, state: ZoneState) {
  const key = `${stadiumId}:${id}`;
  memoryStore.set(key, state);
}

export async function getAllZoneStates(stadiumId: string = DEFAULT_STADIUM_ID): Promise<Record<string, ZoneState>> {
  if (hasFirebaseEnv()) return firestoreGetAll(stadiumId);
  return memoryGetAll(stadiumId);
}

export async function setZoneState(input: {
  stadiumId?: string;
  id: string;
  crowdLevel: CrowdLevel;
  waitTimeMin: number | null;
}): Promise<ZoneState> {
  const stadiumId = input.stadiumId ?? DEFAULT_STADIUM_ID;
  const updated: ZoneState = {
    crowdLevel: input.crowdLevel,
    waitTimeMin: input.waitTimeMin,
    updatedAtMs: Date.now(),
  };

  if (hasFirebaseEnv()) {
    await firestoreSet(stadiumId, input.id, updated);
    return updated;
  }

  memorySet(stadiumId, input.id, updated);
  return updated;
}

