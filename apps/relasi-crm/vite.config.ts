import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	base: process.env.BASE_PATH ?? "/weaveward-showcase/relasi-crm/",
	plugins: [react(), tailwindcss()],
	server: { port: 4422, host: "127.0.0.1" },
	preview: { port: 4422, host: "127.0.0.1" },
	build: { target: "es2022" },
});
