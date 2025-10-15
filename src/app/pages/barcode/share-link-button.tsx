"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";

interface ShareLinkButtonProps {
	shareToken: string;
}

export function ShareLinkButton({ shareToken }: ShareLinkButtonProps) {
	const handleShare = async () => {
		const shareUrl = `${window.location.origin}/barcode/${shareToken}`;

		try {
			// Try to use the Web Share API if available
			if (navigator.share) {
				await navigator.share({
					title: "Check out this barcode",
					url: shareUrl,
				});
				toast.success("Shared successfully!");
			} else {
				// Fallback to clipboard copy
				await navigator.clipboard.writeText(shareUrl);
				toast.success("Link copied to clipboard!");
			}
		} catch (error) {
			// If user cancels the share dialog, don't show error
			if (error instanceof Error && error.name !== "AbortError") {
				console.error("Share error:", error);
				toast.error("Failed to share link");
			}
		}
	};

	return (
		<Button
			variant="ghost"
			size="icon"
			onClick={handleShare}
			title="Share barcode"
		>
			<Share2 className="h-4 w-4" />
		</Button>
	);
}
