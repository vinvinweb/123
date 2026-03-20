-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "EvidenceGrade" AS ENUM ('A', 'B', 'C', 'D');

-- CreateEnum
CREATE TYPE "ReportType" AS ENUM ('COUNTRY', 'DISTRIBUTOR', 'OPERATOR');

-- CreateEnum
CREATE TYPE "QueryMode" AS ENUM ('GENERAL', 'CONTEXT', 'ACTION');

-- CreateEnum
CREATE TYPE "DecisionEntityType" AS ENUM ('COUNTRY', 'DISTRIBUTOR');

-- CreateEnum
CREATE TYPE "DecisionStateType" AS ENUM ('SHORTLIST', 'WATCH', 'EXCLUDE');

-- CreateTable
CREATE TABLE "Country" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "productFocus" TEXT NOT NULL,
    "marketObjective" TEXT NOT NULL,
    "priorityTier" TEXT NOT NULL,
    "recommendedEntryMode" TEXT NOT NULL,
    "leadMotion" TEXT NOT NULL,
    "channelOpenState" TEXT NOT NULL,
    "executiveSummary" TEXT NOT NULL,
    "overallScore" INTEGER NOT NULL,
    "replacementWindowFlag" BOOLEAN NOT NULL DEFAULT false,
    "publicWebRefreshedAt" TIMESTAMP(3),
    "lastRefreshDelta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CountryScore" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "clinicalDemand" INTEGER NOT NULL,
    "octEducationReadiness" INTEGER NOT NULL,
    "marketAccessibility" INTEGER NOT NULL,
    "paymentReimbursement" INTEGER NOT NULL,
    "competitiveIntensityWindow" INTEGER NOT NULL,
    "channelAvailability" INTEGER NOT NULL,
    "strategicFit" INTEGER NOT NULL,
    "geopoliticalComplianceRisk" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,

    CONSTRAINT "CountryScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Distributor" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "coverage" TEXT NOT NULL,
    "relevanceSummary" TEXT NOT NULL,
    "portfolioSummary" TEXT NOT NULL,
    "serviceSummary" TEXT NOT NULL,
    "decisionStructure" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,
    "replacementWindowFlag" BOOLEAN NOT NULL DEFAULT false,
    "knockout" BOOLEAN NOT NULL DEFAULT false,
    "publicWebRefreshedAt" TIMESTAMP(3),
    "lastRefreshDelta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Distributor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DistributorScore" (
    "id" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL,
    "channelFit" INTEGER NOT NULL,
    "portfolioFit" INTEGER NOT NULL,
    "clinicalAccess" INTEGER NOT NULL,
    "commercialExecution" INTEGER NOT NULL,
    "regulatoryImportReadiness" INTEGER NOT NULL,
    "serviceApplicationSupport" INTEGER NOT NULL,
    "strategicAlignment" INTEGER NOT NULL,
    "decisionAccess" INTEGER NOT NULL,
    "tier" TEXT NOT NULL,
    "suggestedAction" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,
    "topStrengths" JSONB NOT NULL,
    "topRisks" JSONB NOT NULL,

    CONSTRAINT "DistributorScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceItem" (
    "id" TEXT NOT NULL,
    "distributorId" TEXT,
    "countryId" TEXT,
    "sourceName" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "sourceDate" TIMESTAMP(3),
    "grade" "EvidenceGrade" NOT NULL,
    "confidence" INTEGER NOT NULL,

    CONSTRAINT "EvidenceItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contact" (
    "id" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "email" TEXT,
    "linkedinUrl" TEXT,
    "contactType" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,

    CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "ReportType" NOT NULL,
    "countryId" TEXT,
    "distributorId" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payload" JSONB NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GPTQuery" (
    "id" TEXT NOT NULL,
    "mode" "QueryMode" NOT NULL,
    "prompt" TEXT NOT NULL,
    "context" JSONB,
    "answer" JSONB NOT NULL,
    "confidence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GPTQuery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DecisionState" (
    "id" TEXT NOT NULL,
    "entityType" "DecisionEntityType" NOT NULL,
    "entitySlug" TEXT NOT NULL,
    "state" "DecisionStateType" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DecisionState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedView" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "pageType" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "context" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedView_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Country_slug_key" ON "Country"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CountryScore_countryId_key" ON "CountryScore"("countryId");

-- CreateIndex
CREATE UNIQUE INDEX "Distributor_slug_key" ON "Distributor"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "DistributorScore_distributorId_key" ON "DistributorScore"("distributorId");

-- CreateIndex
CREATE UNIQUE INDEX "DecisionState_entityType_entitySlug_key" ON "DecisionState"("entityType", "entitySlug");

-- AddForeignKey
ALTER TABLE "CountryScore" ADD CONSTRAINT "CountryScore_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Distributor" ADD CONSTRAINT "Distributor_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DistributorScore" ADD CONSTRAINT "DistributorScore_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceItem" ADD CONSTRAINT "EvidenceItem_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceItem" ADD CONSTRAINT "EvidenceItem_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
