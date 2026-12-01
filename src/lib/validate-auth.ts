import type { NextRequest } from "next/server";
import { isEmail } from "@/lib/auth";

export async function readJsonObject(
  request: NextRequest,
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return isEmail(email) ? email : null;
}

// the client sends a SHA-256 hex digest of the password
export function readHash(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const hash = value.trim();
  return /^[a-f0-9]{64}$/i.test(hash) ? hash : null;
}

export function readText(value: unknown, maxLength = 100): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length > 0 && text.length <= maxLength ? text : null;
}

export function readPhone(value: unknown, allowEmpty = false): string | null {
  if (typeof value !== "string") return null;
  const phone = value.trim();
  if (!phone) return allowEmpty ? "" : null;
  return /^07\d{8}$/.test(phone) ? phone : null;
}
