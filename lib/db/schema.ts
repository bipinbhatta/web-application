import { serial, text, integer, date, timestamp, pgTable } from "drizzle-orm/pg-core"

export const bucketRecords = pgTable("bucket_records", {
  id: serial("id").primaryKey(),
  recordDate: date("record_date").notNull(),
  staff: text("staff").notNull(),
  buckets: integer("buckets").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export type BucketRecord = typeof bucketRecords.$inferSelect
