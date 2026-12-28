import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const PORTAL_ACCESS_PATH = path.resolve(process.cwd(), '../../portal-access-shared.json');

function readJsonBody(req) {
	return new Promise((resolve, reject) => {
		let data = '';
		req.on('data', (chunk) => (data += chunk));
		req.on('end', () => {
			try {
				resolve(data ? JSON.parse(data) : {});
			} catch (err) {
				reject(err);
			}
		});
		req.on('error', reject);
	});
}

function portalAccessBridge() {
	return {
		name: 'portal-access-shared-bridge',
		configureServer(server) {
			server.middlewares.use('/api/portal-access', async (req, res) => {
				res.setHeader('Content-Type', 'application/json');
				res.setHeader('Cache-Control', 'no-store');
				try {
					if (req.method === 'POST') {
						const body = await readJsonBody(req);
						if (Array.isArray(body?.accounts)) {
							fs.writeFileSync(
								PORTAL_ACCESS_PATH,
								JSON.stringify({ updatedAt: new Date().toISOString(), accounts: body.accounts }, null, 2),
								'utf-8'
							);
							res.statusCode = 200;
							res.end(JSON.stringify({ ok: true, accounts: body.accounts }));
							return;
						}
						res.statusCode = 400;
						res.end(JSON.stringify({ ok: false, error: 'Invalid accounts payload' }));
						return;
					}
					if (fs.existsSync(PORTAL_ACCESS_PATH)) {
						const parsed = JSON.parse(fs.readFileSync(PORTAL_ACCESS_PATH, 'utf-8'));
						res.statusCode = 200;
						res.end(JSON.stringify({ ok: true, ...parsed }));
					} else {
						res.statusCode = 200;
						res.end(JSON.stringify({ ok: true, accounts: null }));
					}
				} catch (err) {
					res.statusCode = 500;
					res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
				}
			});
		}
	};
}

export default defineConfig({
	plugins: [sveltekit(), portalAccessBridge()],
	server: {
		port: 5173
	}
});
