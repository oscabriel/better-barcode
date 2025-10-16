"use server";

import { desc, eq } from "drizzle-orm";
import JsBarcode from "jsbarcode";
import { nanoid } from "nanoid";
import { requestInfo } from "rwsdk/worker";
import { DOMImplementation, XMLSerializer } from "xmldom";

import { db } from "@/db";
import { barcode } from "@/db/schema";
import { DB_LIMITS } from "@/lib/utils/constants";
import {
	type DeleteBarcodeInput,
	deleteBarcodeSchema,
	type EncodeTextInput,
	encodeTextSchema,
	type GenerateBarcodeInput,
	type GetSharedBarcodeInput,
	generateBarcodeSchema,
	getSharedBarcodeSchema,
	type SaveBarcodeInput,
	saveBarcodeSchema,
} from "@/lib/validators/barcode";

/**
 * Generate a barcode SVG from text input
 */
export async function generateBarcode(input: GenerateBarcodeInput) {
	const validated = generateBarcodeSchema.parse(input);

	try {
		// Create a virtual DOM for server-side SVG generation
		const xmlSerializer = new XMLSerializer();
		const document = new DOMImplementation().createDocument(
			"http://www.w3.org/1999/xhtml",
			"html",
			null,
		);
		const svgNode = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"svg",
		);

		// Generate the barcode
		JsBarcode(svgNode, validated.text, {
			format: validated.format,
			xmlDocument: document,
			displayValue: true,
			margin: 10,
			width: 2,
			height: 100,
		});

		// Serialize to SVG string
		const svgText = xmlSerializer.serializeToString(svgNode);

		return {
			success: true,
			svg: svgText,
			inputText: validated.text,
			format: validated.format,
		};
	} catch (error) {
		console.error("Barcode generation error:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to generate barcode. Please check your input and format.",
		};
	}
}

/**
 * Encode text into barcode format (returns encoded string representation)
 */
export async function encodeText(input: EncodeTextInput) {
	const validated = encodeTextSchema.parse(input);

	try {
		let encodedText: string;

		// Use the Code 128 encoder for CODE128 format
		if (validated.format === "CODE128") {
			const { encodeCode128 } = await import("@/lib/barcode-encoder");
			encodedText = encodeCode128(validated.text);

			if (!encodedText) {
				return {
					success: false,
					error:
						"Failed to encode text. The input may contain invalid characters for CODE128.",
				};
			}
		} else {
			// For other formats, encoding is not yet implemented
			return {
				success: false,
				error: `Encoding is currently only supported for CODE128 format. Format ${validated.format} encoding is not yet implemented.`,
			};
		}

		return {
			success: true,
			encodedText,
			inputText: validated.text,
			format: validated.format,
		};
	} catch (error) {
		console.error("Text encoding error:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to encode text",
		};
	}
}

/**
 * Save a barcode to the user's history
 */
export async function saveBarcodeToHistory(input: SaveBarcodeInput) {
	const { ctx } = requestInfo;

	if (!ctx.user) {
		return {
			success: false,
			error: "You must be signed in to save barcodes",
		};
	}

	const validated = saveBarcodeSchema.parse(input);

	try {
		// Generate a unique share token
		const shareToken = nanoid(10);

		const [newBarcode] = await db
			.insert(barcode)
			.values({
				userId: ctx.user.id,
				type: validated.type,
				format: validated.format,
				inputText: validated.inputText,
				outputData: validated.outputData,
				shareToken,
			})
			.returning();

		return {
			success: true,
			barcode: newBarcode,
			shareToken,
		};
	} catch (error) {
		console.error("Save barcode error:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to save barcode",
		};
	}
}

/**
 * Get all barcodes for the current user
 */
export async function getUserBarcodes() {
	const { ctx } = requestInfo;

	if (!ctx.user) {
		return {
			success: false,
			error: "You must be signed in to view your barcodes",
		};
	}

	try {
		const userBarcodes = await db
			.select()
			.from(barcode)
			.where(eq(barcode.userId, ctx.user.id))
			.orderBy(desc(barcode.createdAt))
			.limit(DB_LIMITS.BARCODE_HISTORY);

		return {
			success: true,
			barcodes: userBarcodes,
		};
	} catch (error) {
		console.error("Get user barcodes error:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to fetch barcodes",
		};
	}
}

/**
 * Delete a barcode from history (auth protected)
 */
export async function deleteBarcodeFromHistory(input: DeleteBarcodeInput) {
	const { ctx } = requestInfo;

	if (!ctx.user) {
		return {
			success: false,
			error: "You must be signed in to delete barcodes",
		};
	}

	const validated = deleteBarcodeSchema.parse(input);

	try {
		// First, check if the barcode exists and belongs to the user
		const [existingBarcode] = await db
			.select()
			.from(barcode)
			.where(eq(barcode.id, validated.id))
			.limit(1);

		if (!existingBarcode) {
			return {
				success: false,
				error: "Barcode not found",
			};
		}

		if (existingBarcode.userId !== ctx.user.id) {
			return {
				success: false,
				error: "You do not have permission to delete this barcode",
			};
		}

		// Delete the barcode
		await db.delete(barcode).where(eq(barcode.id, validated.id));

		return {
			success: true,
		};
	} catch (error) {
		console.error("Delete barcode error:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to delete barcode",
		};
	}
}

/**
 * Get a shared barcode by its share token (public access)
 */
export async function getSharedBarcode(input: GetSharedBarcodeInput) {
	const validated = getSharedBarcodeSchema.parse(input);

	try {
		const [sharedBarcode] = await db
			.select()
			.from(barcode)
			.where(eq(barcode.shareToken, validated.shareToken))
			.limit(1);

		if (!sharedBarcode) {
			return {
				success: false,
				error: "Barcode not found",
			};
		}

		return {
			success: true,
			barcode: sharedBarcode,
		};
	} catch (error) {
		console.error("Get shared barcode error:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to fetch barcode",
		};
	}
}
