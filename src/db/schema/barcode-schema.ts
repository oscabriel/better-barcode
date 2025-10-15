import type { InferSelectModel } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth-schema";

export const barcode = sqliteTable(
	"barcode",
	{
		id: integer().primaryKey(),
		userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
		type: text({ enum: ["generate", "encode", "decode"] }).notNull(),
		format: text().notNull(), // CODE128, EAN13, QR, etc.
		inputText: text("input_text").notNull(),
		outputData: text("output_data").notNull(), // SVG string or encoded text
		shareToken: text("share_token").unique().notNull(),
		createdAt: integer("created_at", { mode: "timestamp" })
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(table) => [
		index("idx_barcode_user_id").on(table.userId),
		index("idx_barcode_created_at").on(table.createdAt),
		index("idx_barcode_share_token").on(table.shareToken),
	],
);

export type Barcode = InferSelectModel<typeof barcode>;
