import { AlertCircle } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { BarcodeDisplay } from "@/app/pages/barcode/barcode-display";
import { DownloadBarcodeButton } from "@/app/pages/barcode/download-barcode-button";
import { getSharedBarcode } from "@/app/pages/barcode/functions";
import { link } from "@/lib/utils/links";

interface SharedBarcodePageProps {
	shareToken: string;
}

export async function SharedBarcodePage({
	shareToken,
}: SharedBarcodePageProps) {
	// Fetch the shared barcode
	const result = await getSharedBarcode({ shareToken });

	if (!result.success || !result.barcode) {
		return (
			<div className="container mx-auto max-w-2xl px-4 py-16">
				<Card className="border-destructive/50">
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-destructive">
							<AlertCircle className="h-5 w-5" />
							Barcode Not Found
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<p className="text-muted-foreground">
							{result.error || "This barcode could not be found or has been deleted."}
						</p>
						<Button asChild>
							<a href={link("/")}>Go to Home</a>
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	const barcode = result.barcode;

	return (
		<div className="container mx-auto max-w-4xl px-4 py-8">
			<div className="mb-6 space-y-2">
				<h1 className="text-3xl font-bold tracking-tight">Shared Barcode</h1>
				<p className="text-muted-foreground">
					View and download this shared barcode
				</p>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-start justify-between">
						<div>
							<CardTitle>
								{barcode.format} Barcode
							</CardTitle>
							<p className="mt-1 text-sm text-muted-foreground">
								Type: <span className="capitalize">{barcode.type}</span>
							</p>
						</div>
						{barcode.type === "generate" && (
							<DownloadBarcodeButton
								svgData={barcode.outputData}
								filename={`barcode-${barcode.shareToken}`}
							/>
						)}
					</div>
				</CardHeader>
				<CardContent className="space-y-6">
					{/* Display the barcode */}
					{barcode.type === "generate" && (
						<BarcodeDisplay
							barcode={{
								svg: barcode.outputData,
								inputText: barcode.inputText,
								format: barcode.format,
							}}
						/>
					)}

					{/* For encoded or decoded barcodes, show the text */}
					{(barcode.type === "encode" || barcode.type === "decode") && (
						<div className="rounded-lg border border-gray-200 bg-white p-6">
							<div className="space-y-3">
								<div>
									<p className="text-sm font-medium text-gray-700">Input</p>
									<p className="font-mono text-sm text-gray-900 break-all">
										{barcode.inputText}
									</p>
								</div>
								<div>
									<p className="text-sm font-medium text-gray-700">Output</p>
									<p className="font-mono text-sm text-gray-900 break-all">
										{barcode.outputData}
									</p>
								</div>
							</div>
						</div>
					)}

					{/* Call to action */}
					<div className="rounded-lg border border-primary/20 bg-primary/5 p-6 text-center">
						<p className="mb-4 text-sm text-muted-foreground">
							Want to create your own barcodes?
						</p>
						<Button asChild>
							<a href={link("/")}>Try Better Barcode</a>
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
