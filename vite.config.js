import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// base './' lets the build run from any sub-path (GitHub Pages project sites).
// viteSingleFile inlines JS and CSS so dist/index.html is one self-contained file.
export default defineConfig({ base: './', plugins: [react(), viteSingleFile()] });
