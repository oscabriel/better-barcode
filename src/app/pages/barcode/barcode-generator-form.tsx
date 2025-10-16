"use client";

import { useForm } from "@tanstack/react-form";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/app/components/ui/select";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@/app/components/ui/tabs";
import {
	encodeText,
	generateBarcode,
	saveBarcodeToHistory,
} from "@/app/pages/barcode/functions";
import { ImageUploadDecoder } from "@/app/pages/barcode/image-upload-decoder";
import {
	barcodeFormats,
	generateBarcodeSchema,
} from "@/lib/validators/barcode";

interface BarcodeGeneratorFormProps {
	onBarcodeGenerated?: (barcode: {
		svg: string;
		inputText: string;
		format: string;
	}) => void;
	onBarcodeEncoded?: (encoded: {
		encodedText: string;
		inputText: string;
		format: string;
	}) => void;
	onBarcodeDecoded?: (decoded: { text: string; format: string }) => void;
}

export function BarcodeGeneratorForm({
	onBarcodeGenerated,
	onBarcodeEncoded,
	onBarcodeDecoded,
}: BarcodeGeneratorFormProps) {
	const textId = useId();
	const formatId = useId();

	const [isPending, startTransition] = useTransition();
	const [activeTab, setActiveTab] = useState<"generate" | "encode" | "decode">(
		"generate",
	);

	// Form for Generate/Encode
	const form = useForm({
		defaultValues: {
			text: "",
			format: "CODE128" as const,
		},
		onSubmit: async ({ value }) => {
			// Client-side validation before submission
			const validation = generateBarcodeSchema.safeParse(value);
			if (!validation.success) {
				validation.error.issues.forEach((error) => {
					toast.error(`${error.path.join(".")}: ${error.message}`);
				});
				return;
			}

			startTransition(async () => {
				try {
					if (activeTab === "generate") {
						// Generate barcode
						const result = await generateBarcode(value);

						if (result.success && result.svg) {
							toast.success("Barcode generated successfully!");

							// Call the callback to update parent component
							onBarcodeGenerated?.({
								svg: result.svg,
								inputText: result.inputText,
								format: result.format,
							});

							// Save to history
							await saveBarcodeToHistory({
								type: "generate",
								format: result.format,
								inputText: result.inputText,
								outputData: result.svg,
							});
						} else {
							toast.error(result.error || "Failed to generate barcode");
						}
					} else if (activeTab === "encode") {
						// Encode text
						const result = await encodeText(value);

						if (result.success && result.encodedText) {
							toast.success("Text encoded successfully!");

							// Call the callback to update parent component
							onBarcodeEncoded?.({
								encodedText: result.encodedText,
								inputText: result.inputText,
								format: result.format,
							});

							// Save to history
							await saveBarcodeToHistory({
								type: "encode",
								format: result.format,
								inputText: result.inputText,
								outputData: result.encodedText,
							});
						} else {
							toast.error(result.error || "Failed to encode text");
						}
					}
				} catch (error) {
					console.error("Form submission error:", error);
					toast.error("An unexpected error occurred");
				}
			});
		},
	});

	return (
		<Card className="mb-8">
			<CardHeader>
				<CardTitle>Barcode Generator</CardTitle>
			</CardHeader>
			<CardContent>
				<Tabs
					value={activeTab}
					onValueChange={(v) => setActiveTab(v as typeof activeTab)}
				>
					<TabsList className="grid w-full grid-cols-3">
						<TabsTrigger value="generate">Generate</TabsTrigger>
						<TabsTrigger value="encode">Encode</TabsTrigger>
						<TabsTrigger value="decode">Decode</TabsTrigger>
					</TabsList>

					{/* Generate Tab */}
					<TabsContent value="generate" className="space-y-4">
						<p className="text-muted-foreground text-sm">
							Generate a scannable barcode image from your text or numbers
						</p>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								e.stopPropagation();
								form.handleSubmit();
							}}
							className="space-y-4"
						>
							{/* Text Field */}
							<form.Field name="text">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={textId}>
											Text <span className="text-destructive">*</span>
										</Label>
										<Input
											id={textId}
											name="text"
											type="text"
											placeholder="Enter text or numbers..."
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											onBlur={field.handleBlur}
											disabled={isPending}
											maxLength={200}
											autoComplete="off"
										/>
										<p className="text-muted-foreground text-xs">
											{200 - field.state.value.length} characters remaining
										</p>
									</div>
								)}
							</form.Field>

							{/* Format Field */}
							<form.Field name="format">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={formatId}>
											Format <span className="text-destructive">*</span>
										</Label>
										<Select
											value={field.state.value}
											onValueChange={(value) => field.handleChange(value)}
											disabled={isPending}
										>
											<SelectTrigger id={formatId}>
												<SelectValue placeholder="Select barcode format" />
											</SelectTrigger>
											<SelectContent>
												{barcodeFormats.map((format) => (
													<SelectItem key={format} value={format}>
														{format}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										<p className="text-muted-foreground text-xs">
											CODE128 supports alphanumeric, EAN13 for retail products
										</p>
									</div>
								)}
							</form.Field>

							{/* Submit Button */}
							<Button type="submit" disabled={isPending} className="w-full">
								{isPending ? "Generating..." : "Generate Barcode"}
							</Button>
						</form>
					</TabsContent>

					{/* Encode Tab */}
					<TabsContent value="encode" className="space-y-4">
						<p className="text-muted-foreground text-sm">
							Encode text into a barcode-compatible format for external tools
						</p>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								e.stopPropagation();
								form.handleSubmit();
							}}
							className="space-y-4"
						>
							{/* Text Field */}
							<form.Field name="text">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={textId}>
											Text <span className="text-destructive">*</span>
										</Label>
										<Input
											id={textId}
											name="text"
											type="text"
											placeholder="Enter text to encode..."
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											onBlur={field.handleBlur}
											disabled={isPending}
											maxLength={200}
											autoComplete="off"
										/>
										<p className="text-muted-foreground text-xs">
											{200 - field.state.value.length} characters remaining
										</p>
									</div>
								)}
							</form.Field>

							{/* Format Field */}
							<form.Field name="format">
								{(field) => (
									<div className="space-y-2">
										<Label htmlFor={formatId}>
											Format <span className="text-destructive">*</span>
										</Label>
										<Select
											value={field.state.value}
											onValueChange={(value) => field.handleChange(value)}
											disabled={isPending}
										>
											<SelectTrigger id={formatId}>
												<SelectValue placeholder="Select barcode format" />
											</SelectTrigger>
											<SelectContent>
												{barcodeFormats.map((format) => (
													<SelectItem key={format} value={format}>
														{format}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								)}
							</form.Field>

							{/* Submit Button */}
							<Button type="submit" disabled={isPending} className="w-full">
								{isPending ? "Encoding..." : "Encode Text"}
							</Button>
						</form>
					</TabsContent>

					{/* Decode Tab */}
					<TabsContent value="decode" className="space-y-4">
						<p className="text-muted-foreground text-sm">
							Upload a barcode image to decode its content
						</p>
						<ImageUploadDecoder onBarcodeDecoded={onBarcodeDecoded} />
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}
