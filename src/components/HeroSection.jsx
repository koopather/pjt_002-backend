import React from 'react';

// [시각적 흔적 - 대표 히어로 이미지 컴포넌트 🖼️]
// 거실 모니터링의 라이브 카메라 느낌을 보여주는 장식성 컴포넌트입니다.
export default function HeroSection() {
  return (
    <div className="p-4 pb-0">
      <div className="relative w-full aspect-video rounded-md overflow-hidden bg-gray-300 shadow-sm">
        {/* 거실 모니터링 카메라의 정적 화면 이미지 */}
        <img 
          src="https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=800&auto=format&fit=crop" 
          alt="Living Room" 
          className="w-full h-full object-cover" 
        />
        
        {/* 현재 상태가 생생하게 유지되고 있음을 알리는 오버레이 뱃지 */}
        <div className="absolute bottom-3 left-3 bg-surface px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
          <span className="text-[10px]">🟢</span>
          <span className="text-ink text-[12px] font-medium">Live Monitoring</span>
        </div>
      </div>
    </div>
  );
}
