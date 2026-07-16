import React from 'react';
import { Settings, AlertTriangle, PhoneCall, MessageSquare } from 'lucide-react';
// [시각적 흔적 - 실제 전화 발신을 위한 API 임포트 📡]
import { makeEmergencyCall } from '../api/dashboardApi.js';

// [시각적 흔적 - 낙상(DANGER) 시 전체를 가리는 긴급 비상 프로토콜 모달 화면 🚨]
// Props: 어머님의 안전 데이터 'statusData'와 복구 트리거 콜백 함수 'onDismiss'를 받습니다.
export default function AlertScreen({ statusData, onDismiss }) {
  const guardianNumber = "010-2704-0202";

  // 119 통화 다이얼을 띄워주는 보조 동작
  const handleCall119 = () => {
    // 실제 모바일 디바이스인 경우 바로 119 전화연결 다이얼을 실행합니다.
    window.location.href = "tel:119";
  };

  // [추가] 보호자에게 실제로 음성 전화를 거는 동작 (Twilio Voice API 연동)
  const handleTriggerRealCall = async () => {
    try {
      const res = await makeEmergencyCall(guardianNumber);
      alert(`📞 보호자(${guardianNumber})에게 비상 음성 전화를 걸었습니다!\n(${res.message})`);
    } catch (error) {
      alert(`❌ 전화 발신 실패: ${error.message}\n(.env 파일의 Twilio 인증 정보를 다시 확인해 주세요.)`);
    }
  };

  // 보호자에게 수동으로 SMS 문자 메시지 링크 열기
  const handleSendSMS = () => {
    const message = `[Mother's Safety Monitor] 🚨 긴급 상황 발생! 부모님의 공간(${statusData?.location || '거실'})에서 낙상이 감지되었습니다. 즉시 확인 바랍니다.`;
    const encodedMessage = encodeURIComponent(message);
    window.location.href = `sms:${guardianNumber}?body=${encodedMessage}`;
  };

  return (
    <div className="absolute inset-0 bg-red-600 z-50 flex flex-col font-sans animate-pulse">
      {/* 긴급 상단 헤더 */}
      <header className="h-[64px] bg-black/20 flex items-center justify-between px-4 shrink-0 backdrop-blur-sm">
        <div className="w-6"></div>
        <h1 className="text-white/90 text-[14px] font-bold tracking-widest uppercase">Emergency Protocol</h1>
        <button className="text-white/80 active:scale-95 transition-transform">
          <Settings className="w-5 h-5" />
        </button>
      </header>

      {/* 경보 본문 내용 */}
      <main className="flex-1 overflow-y-auto flex flex-col justify-center">
        <div className="px-4 text-center mt-[-20px]">
          {/* 바운스 애니메이션이 가미된 긴급 기호 */}
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl animate-bounce">
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
          
          <h2 className="text-white text-[56px] font-black tracking-tighter leading-none drop-shadow-2xl mb-4">
            DANGER
          </h2>
          
          <p className="text-red-100 text-[16px] font-medium tracking-wide bg-black/20 inline-block px-5 py-2.5 rounded-full mb-6">
            📍 {statusData?.location || 'Living Room'} &nbsp;|&nbsp; ⏱️ 방금 전 감지
          </p>

          {/* 보호자 정보 및 전송 상태 상시 안내 박스 */}
          <div className="bg-white/10 border border-white/20 rounded-md p-4 max-w-[280px] mx-auto backdrop-blur-md">
            <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider mb-1">Emergency Contact</p>
            <p className="text-white text-[18px] font-black tracking-wide">{guardianNumber}</p>
            <p className="text-red-200 text-[10px] mt-1">위 보호자 연락처로 긴급 문자/전화 알림이 자동 연결됩니다.</p>
          </div>
        </div>
      </main>

      {/* 하단 긴급 탈출 액션 버튼 */}
      <footer className="w-full shrink-0 flex flex-col pb-6 px-4 gap-3">
        {/* 119 긴급 발신 버튼 */}
        <button 
          onClick={handleCall119}
          className="w-full h-[64px] bg-black rounded-md shadow-[0_-10px_30px_rgba(0,0,0,0.3)] flex items-center justify-center gap-3 text-white active:bg-gray-900 transition-colors"
        >
          <PhoneCall className="w-5 h-5 fill-current text-red-500 animate-pulse" />
          <span className="text-[18px] font-black tracking-wider text-red-500">119 긴급 통화 연결</span>
        </button>

        {/* 하단 2중 보조 발신 액션 레이아웃 */}
        <div className="flex gap-2 w-full">
          {/* [추가] 보호자에게 실제 전화를 거는 버튼 */}
          <button 
            onClick={handleTriggerRealCall}
            className="flex-1 h-[54px] bg-white text-red-600 rounded-md shadow-2xl flex items-center justify-center gap-2 active:bg-gray-100 transition-colors text-sm font-bold"
          >
            <PhoneCall className="w-4 h-4 text-red-600" />
            <span>실제 비상전화 걸기</span>
          </button>

          {/* 보호자에게 직접 수동 SMS를 보내는 버튼 */}
          <button 
            onClick={handleSendSMS}
            className="flex-1 h-[54px] bg-white text-red-600 rounded-md shadow-2xl flex items-center justify-center gap-2 active:bg-gray-100 transition-colors text-sm font-bold"
          >
            <MessageSquare className="w-4 h-4 text-red-600" />
            <span>긴급 문자 발송</span>
          </button>
        </div>
        
        {/* 일반 복귀 버튼 */}
        <button 
          onClick={onDismiss}
          className="w-full h-[44px] bg-transparent flex items-center justify-center text-white/70 hover:text-white mt-1 active:bg-black/10 transition-colors"
        >
          <span className="text-[13px] font-medium underline underline-offset-4">상황 종료 (오작동 해제)</span>
        </button>
      </footer>
    </div>
  );
}
