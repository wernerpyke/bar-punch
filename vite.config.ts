import { defineConfig } from 'vite';
import { saveLogs } from './dev-scripts/save-logs';

export default defineConfig({
  plugins: [saveLogs()],
  // A new log must not reload the page.
  server: { watch: { ignored: ['**/logs/**', '**/screenshots/**'] } },
});
