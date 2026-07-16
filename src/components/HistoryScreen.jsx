import React from 'react';
// [시각적 흔적 - Lucide Icons 🎨]
// 타임라인 장식과 상단 달력 필터를 위한 아이콘을 가져옵니다.
import { Calendar, AlertTriangle } from 'lucide-react';

// [시각적 흔적 - 어머님 활동 이력(History) 화면 컴포넌트 🕒]
// Props: App.jsx로부터 오늘 감지된 활동 로그 리스트인 'logs'를 전달받아 동작합니다.
export default function HistoryScreen({ logs = [] }) {
  
  // 날짜 필터 클릭 이벤트 핸들러
  const handleCalendarClick = () => {
    alert("📅 과거 날짜 조회 및 필터 기능은 2차 고도화 단계에서 연동될 예정입니다.");
  };

  return (
    <div className="relative w-full h-full flex flex-col font-sans bg-canvas">
      
      {/* 1. 상단 타이틀 영역 (Header) */}
      <header className="h-[56px] bg-surface flex items-center justify-between px-4 border-b border-gray-200 shrink-0 z-20 shadow-sm">
        {/* 중앙 정렬용 빈 공간 */}
        <div className="w-6"></div> 
        <h1 className="text-ink text-[16px] font-semibold tracking-wide">활동 기록</h1>
        <button 
          onClick={handleCalendarClick}
          className="text-ink hover:opacity-80 transition-opacity p-1"
        >
          <Calendar className="w-5 h-5 text-primary" />
        </button>
      </header>

      {/* 2. 스크롤 가능한 메인 이력 리스트 (Scrollable Content) */}
      <main className="flex-1 overflow-y-auto pb-24 p-4 space-y-4">
        
        {/* 당일 날짜 헤더 */}
        <div className="py-1">
          <span className="text-mute text-[12px] font-semibold bg-gray-200 px-2.5 py-1 rounded-full">
            오늘 (Today)
          </span>
        </div>

        {/* 활동 로그 카드 컨테이너 */}
        <div className="bg-surface rounded-md shadow-sm overflow-hidden border border-gray-100">
          {logs.length === 0 ? (
            // 이력이 하나도 없을 때 노출하는 가이드 뷰
            <div className="p-8 text-center text-mute text-[14px]">
              오늘 감지된 활동 이력이 없습니다.
            </div>
          ) : (
            <ul className="flex flex-col">
              {logs.map((log, index) => {
                // 가상 데이터 중 낙상 감지 등의 경고 로그 판단 여부
                const isEmergency = log.room?.toLowerCase().includes('fall') || log.room?.toLowerCase().includes('danger');
                
                return (
                  <li 
                    key={log.id || index}
                    className={`flex items-center gap-4 p-4 relative ${
                      index !== logs.length - 1 ? 'border-b border-canvas' : ''
                    }`}
                  >
                    {/* 긴급 로그의 경우 왼쪽 빨간 경고 선 데코레이션 처리 */}
                    {isEmergency && (
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-alert" />
                    )}

                    {/* 아이콘 원 영역 */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[18px] ${
                      isEmergency ? 'bg-red-50' : 'bg-canvas'
                    }`}>
                      {isEmergency ? (
                        <AlertTriangle className="w-5 h-5 text-alert animate-bounce" />
                      ) : (
                        // 공간 특성을 보여주는 이모티콘 아이콘 (예: 🧊, 🛏️ 등)
                        <span>{log.icon || '📍'}</span>
                      )}
                    </div>

                    {/* 활동 설명 텍스트 영역 */}
                    <div className="flex-1">
                      <p className={`text-[16px] leading-tight mb-0.5 ${
                        isEmergency ? 'text-alert font-bold' : 'text-ink font-medium'
                      }`}>
                        {isEmergency ? '낙상 위험 감지!' : log.room}
                      </p>
                      <p className="text-mute text-[12px]">
                        {isEmergency ? '센서 비상 신호 수신' : '움직임 및 활동 감지'}
                      </p>
                    </div>

                    {/* 발생 시각 */}
                    <span className="text-mute text-[12px] font-mono shrink-0">
                      {log.time}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 이전 일자 안내 예시 */}
        <div className="py-2">
          <span className="text-mute text-[12px] font-semibold bg-gray-200 px-2.5 py-1 rounded-full">
            어제 (Yesterday)
          </span>
        </div>

        {/* 어제의 목업 이력 예시 */}
        <div className="bg-surface rounded-md shadow-sm overflow-hidden border border-gray-100 mb-6 opacity-75">
          <ul className="flex flex-col">
            <li className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 bg-canvas rounded-full flex items-center justify-center shrink-0 text-[18px]">
                🛏️
              </div>
              <div className="flex-1">
                <p class="text-ink text-[16px] font-medium leading-tight mb-0.5">Bedroom</p>
                <p class="text-mute text-[12px]">취침 루틴 정상 종료</p>
              </div>
              <span class="text-mute text-[12px] font-mono">07:15 AM</span>
            </li>
          </ul>
        </div>

      </main>
    </div>
  );
}
