#!/usr/bin/env node
// Creates a React + Vite + TypeScript + Tailwind CSS app skeleton with hash
// routing (GitHub Pages has no rewrites) and IndexedDB storage through Dexie.
//
//   node scripts/new-app.mjs <slug> "<Name>" <devPort>
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/projects.mjs";

const [slug, name, port] = process.argv.slice(2);
if (!slug || !name || !port) {
	console.error('Usage: node scripts/new-app.mjs <slug> "<Name>" <devPort>');
	process.exit(2);
}

const dir = path.join(ROOT, "apps", slug);
if (existsSync(dir)) {
	console.error(`apps/${slug} already exists`);
	process.exit(1);
}

const files = {
	"package.json": `${JSON.stringify(
		{
			name: `@showcase/${slug}`,
			version: "0.1.0",
			private: true,
			type: "module",
			scripts: { dev: "vite", build: "tsc --noEmit && vite build", preview: "vite preview", check: "tsc --noEmit" },
			dependencies: {
				clsx: "^2.1.1",
				dexie: "^4.4.7",
				"dexie-react-hooks": "^4.4.0",
				"lucide-react": "^1.88.0",
				react: "^19.3.0",
				"react-dom": "^19.3.0",
				"react-router": "^7.18.7",
			},
			devDependencies: {
				"@tailwindcss/vite": "^4.3.5",
				"@types/node": "^24.19.2",
				"@types/react": "^19.3.3",
				"@types/react-dom": "^19.3.0",
				"@vitejs/plugin-react": "^6.3.1",
				tailwindcss: "^4.3.5",
				typescript: "^5.9.3",
				vite: "^8.4.1",
			},
		},
		null,
		2,
	)}\n`,
	"vite.config.ts": `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	base: process.env.BASE_PATH ?? "/weaveward-showcase/${slug}/",
	plugins: [react(), tailwindcss()],
	server: { port: ${port}, host: "127.0.0.1" },
	preview: { port: ${port}, host: "127.0.0.1" },
	build: { target: "es2022" },
});
`,
	"tsconfig.json": `${JSON.stringify(
		{
			compilerOptions: {
				target: "ES2022",
				lib: ["ES2023", "DOM", "DOM.Iterable"],
				module: "ESNext",
				moduleResolution: "bundler",
				jsx: "react-jsx",
				strict: true,
				noUncheckedIndexedAccess: true,
				noUnusedLocals: true,
				noUnusedParameters: true,
				noFallthroughCasesInSwitch: true,
				skipLibCheck: true,
				isolatedModules: true,
				verbatimModuleSyntax: true,
				resolveJsonModule: true,
				noEmit: true,
				types: ["vite/client", "node"],
			},
			include: ["src", "vite.config.ts"],
		},
		null,
		2,
	)}\n`,
	"index.html": `<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
		<meta name="robots" content="noindex, nofollow" />
		<meta name="description" content="${name}: a Weaveward concept app with fictional data that stays in your browser." />
		<meta name="theme-color" content="#111111" />
		<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
		<title>${name}</title>
	</head>
	<body>
		<div id="root"></div>
		<script type="module" src="/src/main.tsx"></script>
	</body>
</html>
`,
	"src/main.tsx": `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("The #root element is missing from index.html");

createRoot(container).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
`,
	"src/App.tsx": `import { createHashRouter, RouterProvider } from "react-router";

const router = createHashRouter([
	{
		path: "/",
		element: (
			<main>
				<h1>${name}</h1>
			</main>
		),
	},
]);

export function App() {
	return <RouterProvider router={router} />;
}
`,
	"src/index.css": `@import "tailwindcss";
`,
	"showcase.json": `${JSON.stringify(
		{
			slug,
			name,
			kind: "app",
			category: "Business app",
			tagline: "",
			summary: "",
			pages: [{ key: "dashboard", name: "Dashboard", path: "#/", summary: "", capture: "viewport" }],
		},
		null,
		2,
	)}\n`,
	"public/favicon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#111"/><text x="32" y="43" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#fff" text-anchor="middle">${name.slice(0, 1)}</text></svg>
`,
};

for (const [file, content] of Object.entries(files)) {
	const target = path.join(dir, file);
	mkdirSync(path.dirname(target), { recursive: true });
	writeFileSync(target, content);
}
console.log(`Created apps/${slug}`);
