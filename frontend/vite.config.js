import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// [Vite 설정 - 자동화 주방 기기]
// Vite는 React 코드를 번들링하고 브라우저가 이해할 수 있는 형태로 빠르게 변환해주는 빌드 도구입니다.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    allowedHosts: true // 모든 외부 localtunnel 도메인을 차단 없이 허용하도록 설정 (한국어 주석)
  }
});
