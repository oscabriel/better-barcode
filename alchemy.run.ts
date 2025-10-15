import alchemy from "alchemy";
import {
	D1Database,
	R2Bucket,
	Redwood,
	WranglerJson,
} from "alchemy/cloudflare";

const app = await alchemy("better-barcode");

const database = await D1Database("database", {
	name: `${app.name}-db`,
	migrationsDir: "src/db/migrations",
	adopt: true,
});

const avatarsBucket = await R2Bucket("avatars", {
	name: `${app.name}-avatars`,
	adopt: true,
});

export const worker = await Redwood("redwood-app", {
	name: `${app.name}-site`,
	adopt: true,
	compatibility: "node",
	bindings: {
		DB: database,
		AVATARS_BUCKET: avatarsBucket,
		BETTER_AUTH_URL: alchemy.env.BETTER_AUTH_URL,
		BETTER_AUTH_SECRET: alchemy.secret.env.BETTER_AUTH_SECRET,
		GOOGLE_CLIENT_ID: alchemy.secret.env.GOOGLE_CLIENT_ID,
		GOOGLE_CLIENT_SECRET: alchemy.secret.env.GOOGLE_CLIENT_SECRET,
		GITHUB_CLIENT_ID: alchemy.secret.env.GITHUB_CLIENT_ID,
		GITHUB_CLIENT_SECRET: alchemy.secret.env.GITHUB_CLIENT_SECRET,
		RESEND_API_KEY: alchemy.secret.env.RESEND_API_KEY,
	},
	domains: [alchemy.env.CUSTOM_DOMAIN],
});

await WranglerJson({
	worker,
	path: "wrangler.jsonc",
});

if (app.stage === "prod") {
	console.log({
		url: `https://${alchemy.env.CUSTOM_DOMAIN}`,
	});
}

await app.finalize();
