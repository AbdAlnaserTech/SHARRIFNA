-- ==============================================================================
-- SHARRIFNA (شَرِّفنا) — Migration 9: Phase C Operational Features
-- Generated via Prisma migrate diff from Schema Datamodel
-- Adds durable PostgreSQL persistence for:
-- 1. event_tasks (Event Tasks & Milestones)
-- 2. event_timeline_items (Run of Show & Chronological Timeline)
-- 3. event_budget_plans (Planned Budget Allocations)
-- 4. event_expenses (Actual Expense Tracking)
-- 5. event_vendors (Vendor Directory & Service Assignments)
-- 6. event_tables (Table Layout & Seating Setup)
-- 7. table_seat_assignments (Guest Seating Assignments with Atomic Uniqueness)
-- ==============================================================================

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "TaskCategory" AS ENUM ('LOGISTICS', 'CREATIVE', 'CATERING', 'SECURITY', 'PROGRAM', 'GENERAL', 'VENUE');

-- CreateEnum
CREATE TYPE "BudgetCategory" AS ENUM ('VENUE', 'CATERING', 'PRODUCTION', 'MARKETING', 'HOSPITALITY', 'LOGISTICS', 'SECURITY', 'OTHER');

-- CreateEnum
CREATE TYPE "VendorCategory" AS ENUM ('CATERING', 'PHOTOGRAPHY', 'AV_LIGHTING', 'FLORAL_DECOR', 'SECURITY', 'HOSPITALITY', 'PRINTING', 'ENTERTAINMENT', 'LOGISTICS', 'OTHER');

-- CreateEnum
CREATE TYPE "VendorStatus" AS ENUM ('INQUIRY', 'PROPOSAL_RECEIVED', 'CONTRACTED', 'CONFIRMED', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TableShape" AS ENUM ('ROUND', 'RECTANGULAR', 'U_SHAPE', 'LONG', 'LOUNGE');

-- CreateTable
CREATE TABLE "event_tasks" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "TaskCategory" NOT NULL DEFAULT 'GENERAL',
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "TaskStatus" NOT NULL DEFAULT 'TODO',
    "dueDate" TIMESTAMP(3),
    "assignedToName" TEXT,
    "assignedToEmail" TEXT,
    "assignedVendorId" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_timeline_items" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "location" TEXT,
    "responsiblePerson" TEXT,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isKeyMoment" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_timeline_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_budget_plans" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "category" "BudgetCategory" NOT NULL,
    "description" TEXT NOT NULL,
    "plannedAmountMinor" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_budget_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_expenses" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "category" "BudgetCategory" NOT NULL,
    "description" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "expenseDate" TEXT NOT NULL,
    "vendorId" TEXT,
    "vendorName" TEXT,
    "receiptRef" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_vendors" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "companyName" TEXT,
    "category" "VendorCategory" NOT NULL DEFAULT 'OTHER',
    "contactName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "status" "VendorStatus" NOT NULL DEFAULT 'INQUIRY',
    "agreedCostMinor" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_vendors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_tables" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "tableNumber" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 1,
    "shape" "TableShape" NOT NULL DEFAULT 'ROUND',
    "zoneName" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_tables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "table_seat_assignments" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "guestName" TEXT NOT NULL,
    "seatNumber" INTEGER,
    "notes" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "table_seat_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "event_tasks_eventId_idx" ON "event_tasks"("eventId");

-- CreateIndex
CREATE INDEX "event_tasks_organizationId_idx" ON "event_tasks"("organizationId");

-- CreateIndex
CREATE INDEX "event_tasks_status_idx" ON "event_tasks"("status");

-- CreateIndex
CREATE INDEX "event_tasks_category_idx" ON "event_tasks"("category");

-- CreateIndex
CREATE INDEX "event_tasks_priority_idx" ON "event_tasks"("priority");

-- CreateIndex
CREATE INDEX "event_tasks_assignedVendorId_idx" ON "event_tasks"("assignedVendorId");

-- CreateIndex
CREATE INDEX "event_timeline_items_eventId_idx" ON "event_timeline_items"("eventId");

-- CreateIndex
CREATE INDEX "event_timeline_items_organizationId_idx" ON "event_timeline_items"("organizationId");

-- CreateIndex
CREATE INDEX "event_timeline_items_eventId_startTime_idx" ON "event_timeline_items"("eventId", "startTime");

-- CreateIndex
CREATE INDEX "event_timeline_items_eventId_sortOrder_idx" ON "event_timeline_items"("eventId", "sortOrder");

-- CreateIndex
CREATE INDEX "event_budget_plans_eventId_idx" ON "event_budget_plans"("eventId");

-- CreateIndex
CREATE INDEX "event_budget_plans_organizationId_idx" ON "event_budget_plans"("organizationId");

-- CreateIndex
CREATE INDEX "event_budget_plans_category_idx" ON "event_budget_plans"("category");

-- CreateIndex
CREATE INDEX "event_expenses_eventId_idx" ON "event_expenses"("eventId");

-- CreateIndex
CREATE INDEX "event_expenses_organizationId_idx" ON "event_expenses"("organizationId");

-- CreateIndex
CREATE INDEX "event_expenses_category_idx" ON "event_expenses"("category");

-- CreateIndex
CREATE INDEX "event_expenses_vendorId_idx" ON "event_expenses"("vendorId");

-- CreateIndex
CREATE INDEX "event_vendors_eventId_idx" ON "event_vendors"("eventId");

-- CreateIndex
CREATE INDEX "event_vendors_organizationId_idx" ON "event_vendors"("organizationId");

-- CreateIndex
CREATE INDEX "event_vendors_category_idx" ON "event_vendors"("category");

-- CreateIndex
CREATE INDEX "event_vendors_status_idx" ON "event_vendors"("status");

-- CreateIndex
CREATE INDEX "event_tables_eventId_idx" ON "event_tables"("eventId");

-- CreateIndex
CREATE INDEX "event_tables_organizationId_idx" ON "event_tables"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "event_tables_eventId_tableNumber_key" ON "event_tables"("eventId", "tableNumber");

-- CreateIndex
CREATE UNIQUE INDEX "table_seat_assignments_guestId_key" ON "table_seat_assignments"("guestId");

-- CreateIndex
CREATE INDEX "table_seat_assignments_eventId_idx" ON "table_seat_assignments"("eventId");

-- CreateIndex
CREATE INDEX "table_seat_assignments_organizationId_idx" ON "table_seat_assignments"("organizationId");

-- CreateIndex
CREATE INDEX "table_seat_assignments_tableId_idx" ON "table_seat_assignments"("tableId");

-- CreateIndex
CREATE INDEX "table_seat_assignments_guestId_idx" ON "table_seat_assignments"("guestId");

-- CreateIndex
CREATE UNIQUE INDEX "table_seat_assignments_eventId_guestId_key" ON "table_seat_assignments"("eventId", "guestId");

-- AddForeignKey
ALTER TABLE "event_tasks" ADD CONSTRAINT "event_tasks_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tasks" ADD CONSTRAINT "event_tasks_assignedVendorId_fkey" FOREIGN KEY ("assignedVendorId") REFERENCES "event_vendors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_timeline_items" ADD CONSTRAINT "event_timeline_items_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_budget_plans" ADD CONSTRAINT "event_budget_plans_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_expenses" ADD CONSTRAINT "event_expenses_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_expenses" ADD CONSTRAINT "event_expenses_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "event_vendors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_vendors" ADD CONSTRAINT "event_vendors_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tables" ADD CONSTRAINT "event_tables_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "table_seat_assignments" ADD CONSTRAINT "table_seat_assignments_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "table_seat_assignments" ADD CONSTRAINT "table_seat_assignments_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "event_tables"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "table_seat_assignments" ADD CONSTRAINT "table_seat_assignments_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
