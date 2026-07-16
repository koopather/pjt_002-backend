import React from 'react';
import { User } from 'lucide-react';
import DeviceList from './DeviceList.jsx';

// [시각적 흔적 - 마이페이지 설정 뼈대 컴포넌트 👤]
// Props: 부모(App.jsx)로부터 IoT 기기 연결 리스트인 'devices' 데이터와 새 기기 연동 핸들러인 'onAddDevice'를 받습니다.
export default function ProfileScreen({ devices, onAddDevice }) {
  return (
    <div className="flex flex-col h-full bg-canvas">
      {/* 프로필 및 설정 상단 바 */}
      <header className="h-[56px] bg-surface flex items-center justify-center px-4 border-b border-canvas shrink-0 z-20">
        <h1 className="text-ink text-[16px] font-semibold">Profile & Settings</h1>
      </header>
      
      {/* 프로필 세부 항목 스크롤 컨테이너 */}
      <main className="flex-1 overflow-y-auto pb-24 p-4 space-y-6">
        
        {/* 어머님 모니터링 대상자 신원 요약 카드 */}
        <section className="bg-surface rounded-md p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-canvas rounded-full flex items-center justify-center mb-3 shrink-0">
            <User className="w-10 h-10 text-mute" />
          </div>
          <h2 className="text-ink text-[20px] font-bold">대상자 (어머님)</h2>
          <p className="text-mute text-[14px] mt-1">1인 가구 &nbsp;|&nbsp; 실시간 24시간 모니터링 중</p>
        </section>

        {/* 기기 상태 표시 및 신규 등록을 위한 리스트 블록 */}
        <DeviceList devices={devices} onAddDevice={onAddDevice} />
        
      </main>
    </div>
  );
}
