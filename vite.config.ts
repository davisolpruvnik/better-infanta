import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { execFileSync } from 'child_process';

// 💡 Fixed absolute locations only — never resolve `git` through $PATH
const GIT_BINARIES = ['/usr/bin/git', '/usr/local/bin/git', '/opt/homebrew/bin/git'] as const;

// 💡 Helper to get commit hash (Cloudflare Pages or local git fallback)
const getCommitHash = (): string => {
  const sha = process.env.CF_PAGES_COMMIT_SHA;
  if (sha) {
    return sha.slice(0, 7);
  }
  for (const gitPath of GIT_BINARIES) {
    try {
      return execFileSync(gitPath, ['rev-parse', '--short', 'HEAD'], {
        shell: false,
        stdio: ['ignore', 'pipe', 'ignore'],
      })
        .toString()
        .trim();
    } catch {
      // Binary missing or not a git checkout — try the next fixed location.
    }
  }
  return 'dev';
};

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: false,
    assetsInlineLimit: 4096,
        rollupOptions: {
          output: {
            manualChunks(id) {
              // 💡 Bundles all markdown & content guides into ONE file instead of 50 separate chunks!
              if (id.includes('/content/') || id.includes('markdown')) {
                return 'citizen-charter-content';
              }
            },
          },
        },
  },
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
      open: false,
      filename: 'bundle-analysis.html',
      gzipSize: true,
      brotliSize: false,
    }),
  ],
  // 💡 Injects the commit hash into import.meta.env.VITE_COMMIT_HASH
  define: {
    'import.meta.env.VITE_COMMIT_HASH': JSON.stringify(getCommitHash()),
  },
  assetsInclude: ['**/*.md'],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // 💡 Maps "@/*" directly to your "src" directory
    },
  },
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['.trycloudflare.com']
  },
});
