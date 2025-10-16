"use client";

import { useState } from "react";

import { BarcodeDisplay } from "@/app/pages/barcode/barcode-display";
import { BarcodeGeneratorForm } from "@/app/pages/barcode/barcode-generator-form";
import { UserBarcodeHistory } from "@/app/pages/barcode/user-barcode-history";
import type { Barcode } from "@/db/schema";

interface BarcodeGeneratorPageProps {
	barcodes: Barcode[];
}

export function BarcodeGeneratorPage({ barcodes }: BarcodeGeneratorPageProps) {
	const [currentBarcode, setCurrentBarcode] = useState<{
		svg?: string;
		inputText: string;
		format: string;
	} | null>(null);

	const [encodedText, setEncodedText] = useState<{
		encodedText: string;
		inputText: string;
		format: string;
	} | null>(null);

	const [decodedText, setDecodedText] = useState<{
		text: string;
		format: string;
	} | null>(null);

	const handleBarcodeGenerated = (barcode: {
		svg: string;
		inputText: string;
		format: string;
	}) => {
		setCurrentBarcode(barcode);
		setEncodedText(null); // Clear encoded text when generating
		setDecodedText(null); // Clear decoded text when generating new barcode
	};

	const handleBarcodeEncoded = (encoded: {
		encodedText: string;
		inputText: string;
		format: string;
	}) => {
		setEncodedText(encoded); // Store the encoded text
		setCurrentBarcode(null); // Clear barcode preview when encoding
		setDecodedText(null); // Clear when encoding
	};

	const handleBarcodeDecoded = (decoded: { text: string; format: string }) => {
		setDecodedText(decoded);
		setCurrentBarcode(null); // Clear generated barcode when decoding
		setEncodedText(null); // Clear encoded text when decoding
	};

	return (
		<div className="container mx-auto max-w-6xl space-y-8 px-4 py-8">
			<div className="space-y-2">
				<h1 className="font-bold text-3xl tracking-tight">Barcode Generator</h1>
				<p className="text-muted-foreground">
					Generate, encode, and decode barcodes with ease
				</p>
			</div>

			<div className="grid gap-8 lg:grid-cols-2">
				{/* Left Column: Form */}
				<div className="space-y-6">
					<BarcodeGeneratorForm
						onBarcodeGenerated={handleBarcodeGenerated}
						onBarcodeEncoded={handleBarcodeEncoded}
						onBarcodeDecoded={handleBarcodeDecoded}
					/>
				</div>

				{/* Right Column: Preview */}
				<div className="space-y-6">
					{decodedText ? (
						<div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-6">
							<h3 className="font-semibold text-green-900 text-lg">
								Decoded Result
							</h3>
							<div className="space-y-2">
								<div>
									<p className="font-medium text-green-700 text-sm">Format</p>
									<p className="font-mono text-green-900 text-lg">
										{decodedText.format}
									</p>
								</div>
								<div>
									<p className="font-medium text-green-700 text-sm">Text</p>
									<p className="break-all font-mono text-green-900 text-lg">
										{decodedText.text}
									</p>
								</div>
							</div>
						</div>
					) : encodedText ? (
						<div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50 p-6">
							<h3 className="font-semibold text-blue-900 text-lg">
								Encoded Result
							</h3>
							<div className="space-y-2">
								<div>
									<p className="font-medium text-blue-700 text-sm">Format</p>
									<p className="font-mono text-blue-900 text-lg">
										{encodedText.format}
									</p>
								</div>
								<div>
									<p className="font-medium text-blue-700 text-sm">
										Original Text
									</p>
									<p className="break-all font-mono text-blue-900 text-lg">
										{encodedText.inputText}
									</p>
								</div>
								<div>
									<p className="font-medium text-blue-700 text-sm">
										Encoded Text
									</p>
									<p className="break-all font-mono text-blue-900 text-lg">
										{encodedText.encodedText}
									</p>
								</div>
							</div>
						</div>
					) : (
						<BarcodeDisplay barcode={currentBarcode} />
					)}
				</div>
			</div>

			{/* History Section */}
			<UserBarcodeHistory barcodes={barcodes} />
		</div>
	);
}
