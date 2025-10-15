import { BarcodeGeneratorPage } from "@/app/pages/barcode/barcode-generator-page";
import { getUserBarcodes } from "@/app/pages/barcode/functions";

export async function BarcodePage() {
	// Fetch user's barcode history
	const result = await getUserBarcodes();
	const barcodes = result.success ? result.barcodes : [];

	return <BarcodeGeneratorPage barcodes={barcodes || []} />;
}
