import type { RequestInfo } from "rwsdk/worker";

import { BarcodePage } from "./barcode-page";
import { BarcodeLandingPage } from "./landing-page";

export async function HomePage(requestInfo: RequestInfo) {
	const { ctx } = requestInfo;
	const isAuthenticated = !!ctx.user;

	if (isAuthenticated) {
		return <BarcodePage />;
	}

	return <BarcodeLandingPage />;
}
