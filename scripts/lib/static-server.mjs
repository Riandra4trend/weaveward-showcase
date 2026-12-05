// A small static file server that mirrors GitHub Pages: each project's dist/
// is mounted at /weaveward-showcase/<slug>/, directories serve index.html,
// a directory without a trailing slash redirects, and misses serve 404.html.
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const TYPES = {
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".webmanifest": "application/manifest+json",
	".txt": "text/plain; charset=utf-8",
	".md": "text/markdown; charset=utf-8",
	".xml": "application/xml; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".avif": "image/avif",
	".gif": "image/gif",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".glb": "model/gltf-binary",
	".gltf": "model/gltf+json",
	".bin": "application/octet-stream",
	".hdr": "application/octet-stream",
	".ktx2": "image/ktx2",
	".wasm": "application/wasm",
	".mp4": "video/mp4",
	".webm": "video/webm",
};

function send(res, status, file) {
	res.writeHead(status, {
		"Content-Type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
		"Cache-Control": "no-store",
	});
	createReadStream(file).pipe(res);
}

/**
 * @param {{ prefix: string, dir: string }[]} mounts prefix like "/weaveward-showcase/slug/"
 * @param {number} port 0 picks a free port
 * @returns {Promise<{ origin: string, close: () => Promise<void> }>}
 */
export function startStaticServer(mounts, port = 0) {
	const server = http.createServer((req, res) => {
		const url = new URL(req.url ?? "/", "http://localhost");
		const pathname = decodeURIComponent(url.pathname);
		const mount = mounts.find((candidate) => pathname.startsWith(candidate.prefix) || `${pathname}/` === candidate.prefix);
		if (!mount) {
			res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
			res.end(`Not mounted: ${pathname}`);
			return;
		}
		if (`${pathname}/` === mount.prefix) {
			res.writeHead(301, { Location: `${mount.prefix}${url.search}` });
			res.end();
			return;
		}
		const root = path.resolve(mount.dir);
		const target = path.resolve(root, `.${pathname.slice(mount.prefix.length - 1)}`);
		if (!target.startsWith(root)) {
			res.writeHead(403);
			res.end();
			return;
		}
		if (existsSync(target) && statSync(target).isFile()) return send(res, 200, target);
		if (existsSync(target) && statSync(target).isDirectory()) {
			if (!pathname.endsWith("/")) {
				res.writeHead(301, { Location: `${pathname}/${url.search}` });
				res.end();
				return;
			}
			const index = path.join(target, "index.html");
			if (existsSync(index)) return send(res, 200, index);
		}
		if (existsSync(`${target}.html`)) return send(res, 200, `${target}.html`);
		const notFound = path.join(root, "404.html");
		if (existsSync(notFound)) return send(res, 404, notFound);
		res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
		res.end("Not found");
	});
	return new Promise((resolve, reject) => {
		server.once("error", reject);
		server.listen(port, "127.0.0.1", () => {
			const address = server.address();
			resolve({
				origin: `http://127.0.0.1:${address.port}`,
				close: () => new Promise((done) => server.close(() => done())),
			});
		});
	});
}
