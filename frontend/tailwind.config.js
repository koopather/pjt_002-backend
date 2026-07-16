/** @type {import('tailwindcss').Config} */
// [Tailwind CSS 설정 - 색상 및 폰트 디자인 규칙서]
// 프로젝트 전반에 적용할 폰트(Pretendard), 테마 색상(primary, safe, alert 등)을 정의합니다.
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
      },
      colors: {
        primary: '#005088',
        safe: '#11CAA0',
        alert: '#D30005',
        canvas: '#F4F4F4',
        surface: '#ffffff',
        ink: '#1A1A1A',
        mute: '#707072',
      },
      borderRadius: {
        'md': '16px',
        'full': '9999px',
      }
    },
  },
  plugins: [],
}
