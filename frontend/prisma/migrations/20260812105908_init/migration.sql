-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "jurisdiction" TEXT DEFAULT 'Subject To Navi Mumbai Jurisdiction',
    "name" TEXT NOT NULL,
    "tagline" TEXT DEFAULT 'FLEET OWNERS & TRANSPORT CONTRACTORS',
    "addressLine" TEXT,
    "email" TEXT,
    "mobile" TEXT,
    "pan" TEXT,
    "gst" TEXT,
    "bankName" TEXT,
    "branch" TEXT,
    "accountNumber" TEXT,
    "ifsc" TEXT,
    "terms" TEXT[] DEFAULT ARRAY['Interest will be charged @ 18% if the bill is not Paid 5 Days after presentation.', 'We are not Responsible for Leakage Breakage Damage,Thief & Fire', 'We do not own more than 10 vehicles.']::TEXT[],
    "proprietorLabel" TEXT DEFAULT 'Proprietor',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "billNo" TEXT NOT NULL,
    "billDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "beNo" TEXT,
    "billToName" TEXT NOT NULL,
    "billToAddress" TEXT,
    "gstPayableBy" TEXT,
    "tripDate" TIMESTAMP(3),
    "vehicleNumber" TEXT,
    "containerNumber" TEXT,
    "particulars" JSONB NOT NULL DEFAULT '[]',
    "advance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "billTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "balance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Invoice_billDate_idx" ON "Invoice"("billDate");
