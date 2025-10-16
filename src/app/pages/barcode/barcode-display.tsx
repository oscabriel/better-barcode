import type { Barcode } from "@/db/schema";

interface BarcodeDisplayProps {
	barcode?:
		| {
				svg?: string;
				inputText: string;
				format: string;
		  }
		| Barcode;
	className?: string;
}

export function BarcodeDisplay({
	barcode,
	className = "",
}: BarcodeDisplayProps) {
	if (!barcode) {
		return (
			<div
				className={`rounded-lg border border-gray-300 border-dashed bg-gray-50 p-8 text-center ${className}`}
			>
				<p className="text-gray-500 text-sm">
					Generate a barcode to see it here
				</p>
			</div>
		);
	}

	// Handle both fresh generation results and database records
	const svgContent = "svg" in barcode ? barcode.svg : barcode.outputData;
	const displayText =
		"inputText" in barcode ? barcode.inputText : barcode.inputText;
	const displayFormat = "format" in barcode ? barcode.format : barcode.format;

	return (
		<div
			className={`space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm ${className}`}
		>
			<div className="flex items-center justify-between border-gray-100 border-b pb-3">
				<div>
					<p className="font-medium text-gray-700 text-sm">Format</p>
					<p className="font-semibold text-gray-900 text-lg">{displayFormat}</p>
				</div>
				<div className="text-right">
					<p className="font-medium text-gray-700 text-sm">Input</p>
					<p className="font-mono text-gray-600 text-sm">{displayText}</p>
				</div>
			</div>

			<div className="flex items-center justify-center bg-white p-6">
				<div
					className="barcode-container"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: SVG generated server-side by jsbarcode
					dangerouslySetInnerHTML={{ __html: svgContent }}
				/>
			</div>
		</div>
	);
}
