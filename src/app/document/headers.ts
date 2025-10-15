import { IS_DEV } from "rwsdk/constants";
import type { RouteMiddleware } from "rwsdk/router";

export const setCommonHeaders =
	(): RouteMiddleware =>
	({ isAction, response, rw: { nonce } }) => {
		// Skip setting headers for RSC actions
		if (isAction) return;

		if (!IS_DEV) {
			// Forces browsers to always use HTTPS for a specified time period (2 years)
			response.headers.set(
				"Strict-Transport-Security",
				"max-age=63072000; includeSubDomains; preload",
			);
		}

		// Forces browser to use the declared content-type instead of trying to guess/sniff it
		response.headers.set("X-Content-Type-Options", "nosniff");

		// Stops browsers from sending the referring webpage URL in HTTP headers
		response.headers.set("Referrer-Policy", "no-referrer");

		// Explicitly disables access to specific browser features/APIs
		response.headers.set(
			"Permissions-Policy",
			"geolocation=(), microphone=(), camera=()",
		);

		// Defines trusted sources for content loading and script execution:
		response.headers.set(
			"Content-Security-Policy",
			`default-src 'self'; script-src 'self' 'nonce-${nonce}' ${IS_DEV ? "'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://avatars.githubusercontent.com https://lh3.googleusercontent.com data:; connect-src 'self' https: ${IS_DEV ? "ws: wss:" : "wss:"}; object-src 'none';`,
		);
	};
