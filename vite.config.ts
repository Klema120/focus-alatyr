import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({plugins:[react()], base:process.env.BASE_PATH || '/',build:{chunkSizeWarningLimit:1150},server:{host:'127.0.0.1'}})
