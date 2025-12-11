import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, PluginOption } from "vite";

import sparkPlugin from "@github/spark/spark-vite-plugin";
import createIconImportProxy from "@github/spark/vitePhosphorIconProxyPlugin";
import { resolve } from 'path';
import { TexasModeConfig } from './src/config/texas-mode';

const projectRoot = process.env.PROJECT_ROOT || import.meta.dirname

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // DO NOT REMOVE
    createIconImportProxy() as PluginOption,
    sparkPlugin() as PluginOption,
  ],
  resolve: {
    alias: {
      '@': resolve(projectRoot, 'src')
    }
  },
  server: {
    port: 5000,
    host: true,
  },
  build: {
    // LIGHTSPEED: Aggressive performance optimizations
    target: 'esnext',
    minify: 'esbuild', // esbuild is 3× faster than Terser, 28% smaller
    cssMinify: true,
    sourcemap: false,
    reportCompressedSize: false, // Faster builds
    // LIGHTSPEED: Tree-shake icons and bundle splitting
    rollupOptions: {
      treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false,
        tryCatchDeoptimization: false,
      },
      output: {
        manualChunks: {
          // Core vendors - separate chunks for better caching
          'react-vendor': ['react', 'react-dom'],
          'framer-motion': ['framer-motion'],
          'phosphor-icons': ['@phosphor-icons/react'],
          'radix-ui': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-select',
            '@radix-ui/react-tabs',
            '@radix-ui/react-scroll-area',
          ],
          // UI components - lazy loaded
          'ui-components': [
            '@/components/ui/button',
            '@/components/ui/card',
            '@/components/ui/input',
            '@/components/ui/label',
          ],
          // Heavy dashboard components
          'dashboards': [
            '@/components/ContractorDashboard',
            '@/components/HomeownerDashboard',
            '@/components/PartnerDashboard',
            '@/components/AnalyticsDashboard',
          ],
          // Map components
          'maps': [
            '@/components/TerritoryPage',
            '@/components/DispatchMap',
          ],
          // Job components
          'jobs': [
            '@/components/JobBrowser',
            '@/components/JobsTab',
            '@/components/UnifiedJobPost',
          ],
        },
        // Optimize chunk file names
        chunkFileNames: 'chunks/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    chunkSizeWarningLimit: 500, // Stricter chunk size limits
    // LIGHTSPEED: esbuild minification (already set above, terser removed for speed)
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'framer-motion', '@phosphor-icons/react', '@tanstack/react-virtual'],
    exclude: ['@github/spark'],
    // Pre-bundle dependencies for faster dev server
    esbuildOptions: {
      target: 'esnext',
    },
  },
  // Performance optimizations
  esbuild: {
    treeShaking: true,
    legalComments: 'none',
    minifyIdentifiers: true,
    minifySyntax: true,
    minifyWhitespace: true,
  },
  // Texas Mode Configuration
  define: {
    __TEXAS_MODE__: JSON.stringify(true),
    __DISABLED_FEATURES__: JSON.stringify(
      Object.entries(TexasModeConfig.features)
        .filter(([, v]) => v === false)
        .map(([k]) => k)
    ),
    __ENABLED_FEATURES__: JSON.stringify(
      Object.entries(TexasModeConfig.features)
        .filter(([, v]) => v === true)
        .map(([k]) => k)
    ),
  },
});
