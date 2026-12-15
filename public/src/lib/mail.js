import nodemailer from "nodemailer";
import { smtpKey, transportOptions } from "@/lib/smtp-settings";
import { prisma } from "@/lib/prisma";
import { mailEnvelope } from "@/lib/mail-identity";
import { getBrand } from "@/lib/branding";
import { passwordResetContent, verificationContent, reservationContent } from "@/lib/branded-mail-content";
import { logger } from "@/lib/logger";

function smtpConfigured(from) {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    from
  );
}

async function createTransporter() {
  const row = await prisma.smtpTransport.findUnique({ where: { id: "installation" } });
  if (row) return nodemailer.createTransport(transportOptions(row, row.passwordCipher ? smtpKey() : undefined));

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number.parseInt(process.env.SMTP_PORT, 10),
    secure: String(process.env.SMTP_SECURE ?? "").toLowerCase() === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
          }
        : undefined,
  });
}

async function sendTextEmail({ to, subject, text, developmentEvent }) {
  const [identity, brand] = await Promise.all([
    prisma.mailIdentity.findUnique({ where: { id: "installation" } }),
    getBrand(),
  ]);
  const envelope = mailEnvelope(identity, brand.name, process.env.SMTP_FROM);
  const configured = await prisma.smtpTransport.count({ where: { id: "installation" } });
  if (!(configured ? envelope.from : smtpConfigured(envelope.from))) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured.");
    }

    logger.info("email.delivery.skipped", {
      kind: developmentEvent,
      reason: "smtp_not_configured",
    });
    return;
  }

  await (await createTransporter()).sendMail({
    ...envelope,
    to,
    subject,
    text,
  });
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  const brand = await getBrand();
  await sendTextEmail({ to, ...passwordResetContent(brand.name, resetUrl), developmentEvent: "password_reset" });
}

export async function sendEmailVerification({ to, verificationUrl }) {
  const brand = await getBrand();
  await sendTextEmail({ to, ...verificationContent(brand.name, verificationUrl), developmentEvent: "email_verification" });
}

export async function sendReservationNotificationEmail({ to, subject, message, reservationUrl }) {
  const brand = await getBrand();
  await sendTextEmail({ to, ...reservationContent(brand.name, subject, message, reservationUrl), developmentEvent: "reservation_notification" });
}
