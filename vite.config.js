import { defineConfig } from 'vite';

const mount = process.env.NEXT_PUBLIC_BASE_PATH;
export default defineConfig({
  base: mount ? '/' + mount.split('/').filter(Boolean).join('/') + '/' : './'
});
