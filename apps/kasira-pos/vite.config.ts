import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	base: process.env.BASE_PATH ?? "/weaveward-showcase/kasira-pos/",
	plugins: [react(), tailwindcss()],
	server: { port: 4421, host: "127.0.0.1" },
	preview: { port: 4421, host: "127.0.0.1" },
	build: { target: "es2022" },
});
