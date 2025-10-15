"use client";

import { BrowserMultiFormatReader } from "@zxing/browser";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { saveBarcodeToHistory } from "@/app/pages/barcode/functions";

interface ImageUploadDecoderProps {
	onBarcodeDecoded?: (decoded: {
		text: string;
		format: string;
	}) => void;
}

export function ImageUploadDecoder({
	onBarcodeDecoded,
}: ImageUploadDecoderProps) {
	const [isDecoding, setIsDecoding] = useState(false);
	const [imagePreview, setImagePreview] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Validate file type
		if (!file.type.startsWith("image/")) {
			toast.error("Please upload a valid image file");
			return;
		}

		// Validate file size (5MB max)
		if (file.size > 5 * 1024 * 1024) {
			toast.error("Image file must be less than 5MB");
			return;
		}

		// Show preview
		const reader = new FileReader();
		reader.onload = (event) => {
			setImagePreview(event.target?.result as string);
		};
		reader.readAsDataURL(file);

		// Decode barcode
		setIsDecoding(true);
		try {
			const codeReader = new BrowserMultiFormatReader();

			// Create an image element from the file
			const imageUrl = URL.createObjectURL(file);
			const image = new Image();

			image.onload = async () => {
				try {
					const result = await codeReader.decodeFromImageElement(image);

					if (result) {
						toast.success("Barcode decoded successfully!");

						const decodedData = {
							text: result.getText(),
							format: result.getBarcodeFormat().toString(),
						};

						// Call the callback
						onBarcodeDecoded?.(decodedData);

						// Save to history
						await saveBarcodeToHistory({
							type: "decode",
							format: decodedData.format,
							inputText: "Decoded from image",
							outputData: decodedData.text,
						});
					}
				} catch (error) {
					console.error("Decoding error:", error);
					toast.error(
						"Failed to decode barcode. Make sure the image contains a valid barcode.",
					);
				} finally {
					URL.revokeObjectURL(imageUrl);
					setIsDecoding(false);
				}
			};

			image.onerror = () => {
				toast.error("Failed to load image");
				URL.revokeObjectURL(imageUrl);
				setIsDecoding(false);
			};

			image.src = imageUrl;
		} catch (error) {
			console.error("Error setting up decoder:", error);
			toast.error("Failed to initialize barcode decoder");
			setIsDecoding(false);
		}
	};

	const handleClearImage = () => {
		setImagePreview(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	return (
		<div className="space-y-4">
			{/* File Input */}
			<div className="space-y-2">
				<Label htmlFor="barcode-image">Upload Barcode Image</Label>
				<Input
					ref={fileInputRef}
					id="barcode-image"
					type="file"
					accept="image/*"
					onChange={handleFileChange}
					disabled={isDecoding}
					className="cursor-pointer"
				/>
				<p className="text-muted-foreground text-xs">
					Supported formats: JPG, PNG, WEBP (max 5MB)
				</p>
			</div>

			{/* Image Preview */}
			{imagePreview && (
				<div className="space-y-2">
					<Label>Preview</Label>
					<div className="relative rounded-lg border border-gray-200 bg-white p-4">
						<img
							src={imagePreview}
							alt="Barcode preview"
							className="mx-auto max-h-64 w-auto object-contain"
						/>
						{!isDecoding && (
							<Button
								variant="outline"
								size="sm"
								onClick={handleClearImage}
								className="mt-2 w-full"
							>
								Clear Image
							</Button>
						)}
					</div>
				</div>
			)}

			{/* Decoding Status */}
			{isDecoding && (
				<div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center">
					<p className="text-sm text-blue-800">Decoding barcode...</p>
				</div>
			)}
		</div>
	);
}
