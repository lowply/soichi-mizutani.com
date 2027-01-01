import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "soichi",
		compatibilityDate: "2026-12-17",
		entrypoint: "./src/index.tsx",
	},
});
