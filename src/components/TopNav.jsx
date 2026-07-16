import React from 'react';
import { Settings } from 'lucide-react';

// [시각적 흔적 - 상단 네비게이션 헤더 컴포넌트 ⚙️]
// Props(프롭스): 부모(App.jsx)로부터 낙상 테스트 상황을 유발하는 handleTestFall 함수를 'onTestFall'이라는 배달 상자로 건네받았습니다.
export default function TopNav({ onTestFall }) {
  return (
    <header className="h-[56px] bg-surface flex items-center justify-between px-4 border-b border-canvas shrink-0 z-20">
      {/* 낙상 상황 시뮬레이션을 위한 긴급 버튼 */}
      <button 
        onClick={onTestFall}
        className="bg-alert text-white text-[10px] px-2 py-1 rounded-full shadow-md hover:opacity-80 active:scale-95 transition-all"
      >
        낙상 발생 테스트
      </button>

      <h1 className="text-ink text-[16px] font-semibold pl-4">Mother's Home</h1>
      
      {/* 환경설정 아이콘 */}
      <button className="text-ink active:scale-95 transition-transform">
        <Settings className="w-5 h-5" />
      </button>
    </header>
  );
}
