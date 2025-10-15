"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { deleteBarcodeFromHistory } from "@/app/pages/barcode/functions";

interface DeleteBarcodeButtonProps {
	barcodeId: number;
}

export function DeleteBarcodeButton({ barcodeId }: DeleteBarcodeButtonProps) {
	const [isPending, startTransition] = useTransition();

	const handleDelete = () => {
		// Confirm deletion
		if (!confirm("Are you sure you want to delete this barcode?")) {
			return;
		}

		startTransition(async () => {
			try {
				const result = await deleteBarcodeFromHistory({ id: barcodeId });

				if (result.success) {
					toast.success("Barcode deleted successfully!");
				} else {
					toast.error(result.error || "Failed to delete barcode");
				}
			} catch (error) {
				console.error("Delete error:", error);
				toast.error("An unexpected error occurred");
			}
		});
	};

	return (
		<Button
			variant="ghost"
			size="icon"
			onClick={handleDelete}
			disabled={isPending}
			title="Delete barcode"
		>
			<Trash2 className="h-4 w-4" />
		</Button>
	);
}
