import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages: https://chulit.github.io/cat-cpns-tryout/
  // Repo: chulit/cat-cpns-tryout. Deploy otomatis via .github/workflows/deploy.yml.
  base: '/cat-cpns-tryout/'
})
