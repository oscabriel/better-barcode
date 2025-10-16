import { Barcode, Lock, Share2 } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { link } from "@/lib/utils/links";

export function BarcodeLandingPage() {
	return (
		<div className="bg-background px-4 py-12">
			<div className="mx-auto max-w-4xl">
				{/* Hero Section */}
				<div className="mb-12 text-center">
					<div className="mb-6 flex justify-center">
						<div className="rounded-full bg-primary/10 p-6">
							<Barcode className="h-12 w-12 text-primary" />
						</div>
					</div>
					<h1 className="mb-6 font-bold text-5xl">Better Barcode</h1>
					<p className="mb-8 text-lg text-muted-foreground sm:text-xl">
						Generate scannable barcodes instantly.
						<br />
						Encode text, decode images, and share with ease.
					</p>
					<Button asChild size="lg" className="py-6 text-lg">
						<a href={link("/sign-in")}>Get Started</a>
					</Button>
				</div>

				{/* Features Section */}
				<div className="grid gap-8 md:grid-cols-3">
					<div className="rounded-lg border border-border bg-card p-6 text-center">
						<div className="mb-4 flex justify-center">
							<div className="rounded-full bg-blue-100 p-3">
								<Barcode className="h-6 w-6 text-blue-600" />
							</div>
						</div>
						<h3 className="mb-2 font-semibold text-lg">Generate</h3>
						<p className="text-muted-foreground text-sm">
							Create scannable barcodes from text or numbers in multiple formats
							including CODE128, EAN13, and more
						</p>
					</div>

					<div className="rounded-lg border border-border bg-card p-6 text-center">
						<div className="mb-4 flex justify-center">
							<div className="rounded-full bg-green-100 p-3">
								<Lock className="h-6 w-6 text-green-600" />
							</div>
						</div>
						<h3 className="mb-2 font-semibold text-lg">Encode & Decode</h3>
						<p className="text-muted-foreground text-sm">
							Encode text into barcode format or decode existing barcodes from
							uploaded images
						</p>
					</div>

					<div className="rounded-lg border border-border bg-card p-6 text-center">
						<div className="mb-4 flex justify-center">
							<div className="rounded-full bg-purple-100 p-3">
								<Share2 className="h-6 w-6 text-purple-600" />
							</div>
						</div>
						<h3 className="mb-2 font-semibold text-lg">Share</h3>
						<p className="text-muted-foreground text-sm">
							Save your barcodes to your history and create shareable links for
							easy distribution
						</p>
					</div>
				</div>

				{/* CTA Section */}
				<div className="mt-12 rounded-lg border border-primary/20 bg-primary/5 p-8 text-center">
					<h2 className="mb-4 font-semibold text-2xl">Ready to get started?</h2>
					<p className="mb-6 text-muted-foreground">
						Sign in to start generating barcodes and save them to your history
					</p>
					<Button asChild variant="default" size="lg">
						<a href={link("/sign-in")}>Sign In Now</a>
					</Button>
				</div>
			</div>
		</div>
	);
}
