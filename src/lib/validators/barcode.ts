import { z } from "zod/v4";

// Supported barcode formats
export const barcodeFormats = [
	"CODE128",
	"EAN13",
	"EAN8",
	"UPC",
	"CODE39",
	"ITF14",
	"MSI",
	"pharmacode",
] as const;

export type BarcodeFormat = (typeof barcodeFormats)[number];

// Validation schema for generating a barcode
export const generateBarcodeSchema = z.object({
	text: z
		.string()
		.min(1, "Text is required")
		.max(200, "Text must be 200 characters or less"),
	format: z.enum(barcodeFormats, {
		errorMap: () => ({ message: "Invalid barcode format" }),
	}),
});

// Validation schema for encoding text
export const encodeTextSchema = z.object({
	text: z
		.string()
		.min(1, "Text is required")
		.max(200, "Text must be 200 characters or less"),
	format: z.enum(barcodeFormats, {
		errorMap: () => ({ message: "Invalid barcode format" }),
	}),
});

// Validation schema for saving barcode to history
export const saveBarcodeSchema = z.object({
	type: z.enum(["generate", "encode", "decode"], {
		errorMap: () => ({ message: "Invalid barcode type" }),
	}),
	format: z.string().min(1, "Format is required"),
	inputText: z.string().min(1, "Input text is required"),
	outputData: z.string().min(1, "Output data is required"),
});

// Validation schema for deleting barcode
export const deleteBarcodeSchema = z.object({
	id: z.number().int().positive("Invalid barcode ID"),
});

// Validation schema for getting shared barcode
export const getSharedBarcodeSchema = z.object({
	shareToken: z.string().min(1, "Share token is required"),
});

// Type exports for use in components
export type GenerateBarcodeInput = z.infer<typeof generateBarcodeSchema>;
export type EncodeTextInput = z.infer<typeof encodeTextSchema>;
export type SaveBarcodeInput = z.infer<typeof saveBarcodeSchema>;
export type DeleteBarcodeInput = z.infer<typeof deleteBarcodeSchema>;
export type GetSharedBarcodeInput = z.infer<typeof getSharedBarcodeSchema>;
