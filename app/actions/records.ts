"use server"

import { db } from "@/lib/db"
import { bucketRecords, type BucketRecord } from "@/lib/db/schema"
import { and, asc, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type RecordInput = {
  recordDate: string
  staff: string
  buckets: number
  notes?: string
}

export async function getRecords(): Promise<BucketRecord[]> {
  return db.select().from(bucketRecords).orderBy(desc(bucketRecords.recordDate), asc(bucketRecords.id))
}

export async function getRecordsForDate(recordDate: string): Promise<BucketRecord[]> {
  return db.select().from(bucketRecords).where(eq(bucketRecords.recordDate, recordDate))
}

export async function createRecord(input: RecordInput) {
  const buckets = Math.trunc(Number(input.buckets))
  if (!input.recordDate) throw new Error("Date is required")
  if (!input.staff?.trim()) throw new Error("Staff name is required")
  if (!Number.isFinite(buckets) || buckets < 0) throw new Error("Buckets must be a non-negative number")

  await db.insert(bucketRecords).values({
    recordDate: input.recordDate,
    staff: input.staff.trim(),
    buckets,
    notes: input.notes?.trim() || null,
  })

  revalidatePath("/", "layout")
}

export async function updateRecord(id: number, input: RecordInput) {
  const buckets = Math.trunc(Number(input.buckets))
  if (!input.recordDate) throw new Error("Date is required")
  if (!input.staff?.trim()) throw new Error("Staff name is required")
  if (!Number.isFinite(buckets) || buckets < 0) throw new Error("Buckets must be a non-negative number")

  await db
    .update(bucketRecords)
    .set({
      recordDate: input.recordDate,
      staff: input.staff.trim(),
      buckets,
      notes: input.notes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(bucketRecords.id, id))

  revalidatePath("/", "layout")
}

export async function deleteRecord(id: number) {
  await db.delete(bucketRecords).where(eq(bucketRecords.id, id))
  revalidatePath("/", "layout")
}
