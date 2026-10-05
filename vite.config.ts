/// <reference types="vitest" />
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ command }) => {
  const isDev = command === 'serve';
  return {
    server: {
      host: true,
      https: (() => {
        const keyPath = './certs/localhost-key.pem';
        const certPath = './certs/localhost.pem';
        if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
          return {
            key: fs.readFileSync(keyPath),
            cert: fs.readFileSync(certPath),
          };
        }
        // Vite has no built-in self-signed HTTPS any more, so fall back to plain HTTP
        console.warn(
          '\x1b[33m[dev] HTTPS certs not found in ./certs — falling back to HTTP. Run `pnpm run gen:certs` to create trusted certs.\x1b[0m',
        );
        return undefined;
      })(),
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'prompt',
        includeAssets: ['icons/*.png', 'icons/*.ico', 'fonts/*'],
        manifest: false, // We're using the public/manifest.json file
        workbox: {
          globPatterns: isDev ? [] : ['**/*.{js,css,html,ico,png,woff,woff2}'],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: true,
    },
  };
});
