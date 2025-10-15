"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";

interface DownloadBarcodeButtonProps {
	svgData: string;
	filename: string;
}

export function DownloadBarcodeButton({
	svgData,
	filename,
}: DownloadBarcodeButtonProps) {
	const handleDownload = () => {
		try {
			// Create a Blob from the SVG data
			const blob = new Blob([svgData], { type: "image/svg+xml" });
			const url = URL.createObjectURL(blob);

			// Create a temporary link and trigger download
			const link = document.createElement("a");
			link.href = url;
			link.download = `${filename}.svg`;
			document.body.appendChild(link);
			link.click();

			// Cleanup
			document.body.removeChild(link);
			URL.revokeObjectURL(url);

			toast.success("Barcode downloaded!");
		} catch (error) {
			console.error("Download error:", error);
			toast.error("Failed to download barcode");
		}
	};

	return (
		<Button
			variant="ghost"
			size="icon"
			onClick={handleDownload}
			title="Download barcode"
		>
			<Download className="h-4 w-4" />
		</Button>
	);
}
