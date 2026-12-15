CREATE TABLE "SmtpTransport" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "host" TEXT NOT NULL,
  "port" INTEGER NOT NULL,
  "mode" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordCipher" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
