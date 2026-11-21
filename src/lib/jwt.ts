import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const SESSION_COOKIE = "vlog_session"; // prefixed with vlog so i don't break anything from other localhost sites
export const MAX_AGE = 60 * 60 * 24 * 7; // si 7 zile bem

function secret() {
  const value = process.env.JWT_SECRET || "";
  return new TextEncoder().encode(value);
}

async function createSessionToken(payload: JWTPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .setIssuer("vlog-it")
    .setAudience("vlog-it")
    .sign(secret());
}

async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, secret(), {
    issuer: "vlog-it",
    audience: "vlog-it",
  });
  return payload;
}

export { createSessionToken, verifySessionToken };
