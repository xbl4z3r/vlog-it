import dbConnect from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import crypto from "node:crypto";
import { readEmail, readJsonObject } from "@/lib/validate-auth";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<GenericAPIResponse>> {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }
  const email = readEmail(body.email);
  if (!email) {
    return NextResponse.json(
      { success: false, error: "Email-ul nu este valid" },
      { status: 400 },
    );
  }

  try {
    await dbConnect();
    const user = await UserModel.findOne({ email });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      // 15 minutes from now
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      user.resetTokenHash = tokenHash;
      user.resetTokenExpiresAt = expiresAt;
      await user.save();

      const resetUrl = `http://localhost:3000/reset-password?token=${rawToken}`;

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      });
      await transporter.sendMail({
        from: `"Vlog-IT" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: "Reseteaza-ti parola Vlog-IT",
        html: `
        <p>Cineva a cerut o resetare a parolei pe aceasta adresa de email, daca nu ai fost tu poti ignora acest mesaj.</p>
        <p><a href="${resetUrl}">Apasa aici pentru a o reseta.</a> (expira in 15 minute).</p>
      `,
      });
    }
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: "A aparut o eroare interna" },
      { status: 500 },
    );
  }
}
