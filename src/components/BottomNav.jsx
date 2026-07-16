import React from 'react';
import { Phone, Home, Clock, User } from 'lucide-react';

// [시각적 흔적 - 하단 탭 네비게이션 및 전화 연결 FAB 컴포넌트 📱]
// Props: 현재 탭 상태인 'currentTab'과 탭 변경 컨트롤러 'onChangeTab'을 받아 동작합니다.
export default function BottomNav({ currentTab, onChangeTab }) {
  // 현재 머물고 있는 탭에 맞춰 활성화 색상(text-safe)과 굵기(font-bold)를 분기 처리합니다.
  const getTabClass = (tabName) => {
    return currentTab === tabName 
      ? 'text-safe font-bold' 
      : 'text-mute hover:text-primary';
  };

  return (
    <>
      {/* 둥둥 떠있는 주요 액션 버튼 (Floating Action Button - FAB) */}
      <button 
        onClick={() => alert("🚨 사전에 등록된 안심 보호자 연락망으로 전화를 연결합니다.")}
        className="absolute bottom-[80px] right-4 w-14 h-14 bg-safe rounded-full shadow-lg flex items-center justify-center text-white z-20 hover:opacity-90 active:scale-95 transition-all"
      >
        <Phone className="w-6 h-6 fill-current" />
      </button>

      {/* 하단 탭 전체 영역 */}
      <nav className="absolute bottom-0 w-full h-[64px] bg-surface border-t border-canvas flex items-center justify-around z-30 px-2 pb-2">
        {/* Home 탭 버튼 */}
        <button 
          onClick={() => onChangeTab('home')}
          className={`flex flex-col items-center gap-1 pt-2 transition-colors ${getTabClass('home')}`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[12px]">Home</span>
        </button>
        
        {/* History 탭 버튼 */}
        <button 
          onClick={() => onChangeTab('history')}
          className={`flex flex-col items-center gap-1 pt-2 transition-colors ${getTabClass('history')}`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[12px]">History</span>
        </button>
        
        {/* Profile 탭 버튼 */}
        <button 
          onClick={() => onChangeTab('profile')}
          className={`flex flex-col items-center gap-1 pt-2 transition-colors ${getTabClass('profile')}`}
        >
          <User className="w-5 h-5" />
          <span className="text-[12px]">Profile</span>
        </button>
      </nav>
    </>
  );
}
