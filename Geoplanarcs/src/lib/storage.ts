import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import { getStore } from "@netlify/blobs";
import { hashPassword } from "./auth";
import type { ClientShowcase, UserRecord } from "./types";

const LOCAL_STORAGE_DIR = path.join(process.cwd(), "storage");
const TMP_STORAGE_DIR = path.join(os.tmpdir(), "geoplanarcs-storage");
const BLOB_DB_STORE = "geoplanarcs-db";
const BLOB_FILES_STORE = "geoplanarcs-uploads";
const DB_KEY = "db.json";

interface StoreData {
  users: UserRecord[];
  showcases: ClientShowcase[];
}

function createSeedData(): StoreData {
  const now = new Date().toISOString();
  const adminEmail =
    process.env.GEOPLANARCS_ADMIN_EMAIL || "admin@geoplanarcs.com";
  const adminPassword =
    process.env.GEOPLANARCS_ADMIN_PASSWORD || "GeoAdmin@2026";

  const adminUser: UserRecord = {
    id: "usr-admin-01",
    name: "Sumaila Osumanu (Admin)",
    email: adminEmail.toLowerCase(),
    role: "admin",
    passwordHash: hashPassword(adminPassword),
    company: "Geoplanarcs Studio",
    phone: "+233 24 4025 454",
    createdAt: now,
  };

  const sampleClientPassword =
    process.env.GEOPLANARCS_DEMO_CLIENT_PASSWORD || "Volta2026!";

  const sampleClient: UserRecord = {
    id: "usr-client-01",
    name: "Dr. Kwame Boateng",
    email: "kwame.boateng@example.com",
    role: "client",
    passwordHash: hashPassword(sampleClientPassword),
    company: "Private Residence Commission",
    phone: "+233 20 555 0142",
    createdAt: now,
  };

  const sampleShowcase: ClientShowcase = {
    id: "sc-kwame-01",
    slug: "kwame-boateng-courtyard-villa",
    referenceCode: "GP-CL-2026-01",
    title: "Boateng Ridge Courtyard Villa",
    subtitle: "Custom 3-Bedroom Diaspora Residence — Hohoe Hills",
    location: "Hohoe Ridge, Volta Region",
    category: "Custom Client Commission",
    summary:
      "Bespoke 286 m² tropical courtyard residence prepared for Dr. Kwame Boateng, pairing cross-ventilated social pavilions with dual garden terraces and a plunge pool.",
    clientId: sampleClient.id,
    clientName: sampleClient.name,
    clientEmail: sampleClient.email,
    accessPasscodeHash: hashPassword(sampleClientPassword),
    isPublicLink: false,
    specs: {
      plotSize: "24m × 22m (528 m²)",
      totalArea: "286 m²",
      footprint: "18m × 16m",
      levels: "1 + Study Loft",
      bedrooms: "3 Suites",
      bathrooms: "3.5 Baths",
      scale: "1 : 100",
      estimatedTimeline: "8 – 10 Months",
    },
    notesForClient:
      "Updated Rev B floor plans reflect the expanded east master suite and shaded pergola deck requested during our November review. You can download all 2D sheets below or orbit the 3D model.",
    plans2D: [
      {
        id: "pl-seed-1",
        title: "Ground Floor Furnished Plan (Rev B)",
        type: "2D Orthographic Plan",
        caption:
          "Primary living pavilion, east bedroom wing, and central pool terrace.",
        url: "/plan2.png",
        fileName: "Boateng-Villa-Ground-Floor-RevB.png",
        mimeType: "image/png",
        uploadedAt: now,
      },
      {
        id: "pl-seed-2",
        title: "Section A-A & Foundation Footing Sheet",
        type: "Construction Blueprint",
        caption:
          "Dimensioned structural foundation layout and pitched timber roof section.",
        url: "/plan1.jpg",
        fileName: "Boateng-Villa-Foundation-Section.jpg",
        mimeType: "image/jpeg",
        uploadedAt: now,
      },
      {
        id: "pl-seed-3",
        title: "Site Context & Boundary Wall Layout",
        type: "Site Masterplan",
        caption:
          "Plot setbacks, driveway entry, and drought-tolerant garden zones.",
        url: "/plan4.jpg",
        fileName: "Boateng-Villa-Site-Plan.jpg",
        mimeType: "image/jpeg",
        uploadedAt: now,
      },
    ],
    model3D: {
      mode: "parametric",
      templateProjectId: "volta-courtyard-villa",
    },
    createdAt: now,
    updatedAt: now,
  };

  return {
    users: [adminUser, sampleClient],
    showcases: [sampleShowcase],
  };
}

function shouldUseNetlifyBlobs(): boolean {
  return Boolean(
    process.env.NETLIFY === "true" ||
      (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext ||
      (process.env.SITE_ID && process.env.NETLIFY_BLOBS_TOKEN)
  );
}

async function resolveWritableStorageDir(): Promise<string> {
  try {
    await fs.mkdir(path.join(LOCAL_STORAGE_DIR, "uploads"), {
      recursive: true,
    });
    const probe = path.join(LOCAL_STORAGE_DIR, ".write-probe");
    await fs.writeFile(probe, "ok", "utf8");
    await fs.unlink(probe);
    return LOCAL_STORAGE_DIR;
  } catch {
    await fs.mkdir(path.join(TMP_STORAGE_DIR, "uploads"), { recursive: true });
    return TMP_STORAGE_DIR;
  }
}

async function readLocalStore(): Promise<StoreData> {
  const dir = await resolveWritableStorageDir();
  const dbPath = path.join(dir, "db.json");
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch {
    const seed = createSeedData();
    await fs.writeFile(dbPath, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function writeLocalStore(data: StoreData): Promise<void> {
  const dir = await resolveWritableStorageDir();
  const dbPath = path.join(dir, "db.json");
  const tmpPath = `${dbPath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpPath, dbPath);
}

async function readStore(): Promise<StoreData> {
  if (shouldUseNetlifyBlobs()) {
    try {
      const store = getStore({ name: BLOB_DB_STORE, consistency: "strong" });
      const existing = (await store.get(DB_KEY, {
        type: "json",
      })) as StoreData | null;
      if (existing && Array.isArray(existing.users) && Array.isArray(existing.showcases)) {
        return existing;
      }
      const seed = createSeedData();
      await store.setJSON(DB_KEY, seed);
      return seed;
    } catch {
      return readLocalStore();
    }
  }
  return readLocalStore();
}

async function writeStore(data: StoreData): Promise<void> {
  if (shouldUseNetlifyBlobs()) {
    try {
      const store = getStore({ name: BLOB_DB_STORE, consistency: "strong" });
      await store.setJSON(DB_KEY, data);
      return;
    } catch {
      await writeLocalStore(data);
      return;
    }
  }
  await writeLocalStore(data);
}

export async function saveUploadedFile(
  storedName: string,
  bytes: Buffer,
  contentType: string
): Promise<void> {
  if (shouldUseNetlifyBlobs()) {
    try {
      const store = getStore({ name: BLOB_FILES_STORE, consistency: "strong" });
      const arrayBuf = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength
      ) as ArrayBuffer;
      await store.set(storedName, arrayBuf, {
        metadata: { contentType },
      });
      return;
    } catch {
      // Fallback to writable local/tmp directory
    }
  }
  const dir = await resolveWritableStorageDir();
  await fs.writeFile(path.join(dir, "uploads", storedName), bytes);
}

export async function readUploadedFile(
  storedName: string
): Promise<Buffer | null> {
  if (shouldUseNetlifyBlobs()) {
    try {
      const store = getStore({ name: BLOB_FILES_STORE, consistency: "strong" });
      const data = await store.get(storedName, { type: "arrayBuffer" });
      if (data) {
        return Buffer.from(data);
      }
    } catch {
      // Fallback to local/tmp directory
    }
  }

  for (const baseDir of [LOCAL_STORAGE_DIR, TMP_STORAGE_DIR]) {
    try {
      return await fs.readFile(path.join(baseDir, "uploads", storedName));
    } catch {
      // Try next storage root
    }
  }
  return null;
}

export async function listUsers(): Promise<UserRecord[]> {
  const db = await readStore();
  return db.users;
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | undefined> {
  const db = await readStore();
  const norm = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === norm);
}

export async function findUserById(
  id: string
): Promise<UserRecord | undefined> {
  const db = await readStore();
  return db.users.find((u) => u.id === id);
}

export async function createOrUpdateClientUser(input: {
  name: string;
  email: string;
  password: string;
  company?: string;
  phone?: string;
}): Promise<UserRecord> {
  const db = await readStore();
  const normEmail = input.email.trim().toLowerCase();
  const existingIdx = db.users.findIndex(
    (u) => u.email.toLowerCase() === normEmail
  );

  if (existingIdx >= 0) {
    const existing = db.users[existingIdx];
    const updated: UserRecord = {
      ...existing,
      name: input.name.trim() || existing.name,
      company: input.company ?? existing.company,
      phone: input.phone ?? existing.phone,
      passwordHash: input.password
        ? hashPassword(input.password)
        : existing.passwordHash,
    };
    db.users[existingIdx] = updated;
    await writeStore(db);
    return updated;
  }

  const created: UserRecord = {
    id: `usr-${crypto.randomBytes(5).toString("hex")}`,
    name: input.name.trim(),
    email: normEmail,
    role: "client",
    passwordHash: hashPassword(input.password),
    company: input.company,
    phone: input.phone,
    createdAt: new Date().toISOString(),
  };
  db.users.push(created);
  await writeStore(db);
  return created;
}

export async function listShowcases(): Promise<ClientShowcase[]> {
  const db = await readStore();
  return db.showcases;
}

export async function findShowcaseBySlug(
  slug: string
): Promise<ClientShowcase | undefined> {
  const db = await readStore();
  return db.showcases.find((s) => s.slug === slug);
}

export async function findShowcaseById(
  id: string
): Promise<ClientShowcase | undefined> {
  const db = await readStore();
  return db.showcases.find((s) => s.id === id);
}

export async function findShowcaseByReferenceCode(
  code: string
): Promise<ClientShowcase | undefined> {
  const db = await readStore();
  const norm = code.trim().toUpperCase();
  return db.showcases.find((s) => s.referenceCode.toUpperCase() === norm);
}

export async function saveShowcase(
  showcase: ClientShowcase
): Promise<ClientShowcase> {
  const db = await readStore();
  const idx = db.showcases.findIndex((s) => s.id === showcase.id);
  if (idx >= 0) {
    db.showcases[idx] = showcase;
  } else {
    db.showcases.unshift(showcase);
  }
  await writeStore(db);
  return showcase;
}

export async function deleteShowcase(id: string): Promise<boolean> {
  const db = await readStore();
  const next = db.showcases.filter((s) => s.id !== id);
  if (next.length === db.showcases.length) return false;
  db.showcases = next;
  await writeStore(db);
  return true;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
