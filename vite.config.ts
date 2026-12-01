import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Relativní cesty fungují lokálně i po nasazení do podadresáře GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
})
