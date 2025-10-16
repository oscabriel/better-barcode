import { format } from "date-fns";

import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/app/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/app/components/ui/table";
import { DeleteBarcodeButton } from "@/app/pages/barcode/delete-barcode-button";
import { DownloadBarcodeButton } from "@/app/pages/barcode/download-barcode-button";
import { ShareLinkButton } from "@/app/pages/barcode/share-link-button";
import type { Barcode } from "@/db/schema";

interface UserBarcodeHistoryProps {
	barcodes: Barcode[];
}

export function UserBarcodeHistory({ barcodes }: UserBarcodeHistoryProps) {
	if (!barcodes || barcodes.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Your Barcode History</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="rounded-lg border border-gray-300 border-dashed bg-gray-50 p-8 text-center">
						<p className="text-gray-500 text-sm">
							No barcodes yet. Generate one to get started!
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Your Barcode History</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Type</TableHead>
								<TableHead>Format</TableHead>
								<TableHead>Input</TableHead>
								<TableHead>Created</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{barcodes.map((barcode) => (
								<TableRow key={barcode.id}>
									<TableCell className="font-medium capitalize">
										{barcode.type}
									</TableCell>
									<TableCell>
										<code className="rounded bg-gray-100 px-2 py-1 text-xs">
											{barcode.format}
										</code>
									</TableCell>
									<TableCell className="max-w-xs truncate font-mono text-xs">
										{barcode.inputText}
									</TableCell>
									<TableCell className="text-muted-foreground text-sm">
										{format(barcode.createdAt, "MMM d, yyyy")}
									</TableCell>
									<TableCell className="text-right">
										<div className="flex items-center justify-end gap-2">
											<ShareLinkButton shareToken={barcode.shareToken} />
											{barcode.type === "generate" && (
												<DownloadBarcodeButton
													svgData={barcode.outputData}
													filename={`barcode-${barcode.id}`}
												/>
											)}
											<DeleteBarcodeButton barcodeId={barcode.id} />
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</CardContent>
		</Card>
	);
}
