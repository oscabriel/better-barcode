import { layout, render, route } from "rwsdk/router";
import { defineApp } from "rwsdk/worker";
import { apiRoutes } from "@/api/routes";
import { Document } from "@/app/document/Document";
import { setCommonHeaders } from "@/app/document/headers";
import { AppLayout } from "@/app/layouts/app-layout";
import { HomePage } from "@/app/pages/barcode/home-page";
import { SharedBarcodePage } from "@/app/pages/barcode/shared-barcode-page";
import { NotFound } from "@/app/pages/not-found";
import { SignIn } from "@/app/pages/sign-in/sign-in-page";
import { appMiddleware } from "@/middleware/app-middleware";
import { redirectIfAuth, requireAuth } from "@/middleware/auth-interruptors";
import { ProfilePage } from "./app/pages/profile/profile-page";

export type { AppContext } from "@/types/app";

export default defineApp([
	setCommonHeaders(),

	appMiddleware,

	apiRoutes,

	render(Document, [
		layout(AppLayout, [
			route("/", HomePage),
			route("/sign-in", [redirectIfAuth, SignIn]),
			route("/profile", [requireAuth, ProfilePage]),
			route("/barcode/:shareToken", ({ params }) => (
				<SharedBarcodePage shareToken={params.shareToken} />
			)),
		]),
		route("*", NotFound),
	]),
]);
