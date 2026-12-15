CREATE TABLE "MailIdentity" (
  "id" TEXT NOT NULL,
  "senderName" TEXT NOT NULL DEFAULT '',
  "senderAddress" TEXT NOT NULL DEFAULT '',
  "replyTo" TEXT NOT NULL DEFAULT '',
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MailIdentity_pkey" PRIMARY KEY ("id")
);
