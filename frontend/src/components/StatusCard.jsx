import React from 'react';
import ActivityList from './ActivityList.jsx';
// [시각적 흔적 - 실제 기획 구체화 탭 및 아이콘 도입 📡]
import { MapPin, HeartPulse, Sparkles } from 'lucide-react';

// [시각적 흔적 - 안전 상태 모니터링 종합 카드 컴포넌트 🛡️ (기획 반영 및 고도화)]
// Props: 부모(App.jsx)로부터 안전 데이터 'statusData'와 일일 활동 내역 'logs'를 상자로 배달받습니다.
export default function StatusCard({ statusData, logs }) {
  const isSafe = statusData?.status === "SAFE";
  
  // 조건부 테마 설정: SAFE면 안심감을 주는 초록색(text-safe), 그 외엔 즉각 주의를 끄는 빨간색(text-alert)을 선택합니다.
  const statusColorClass = isSafe ? "text-safe" : "text-alert";

  // 기획 지침 1번 (추천시스템 제안 멘트 모킹 - 동적 이름 연동) (한국어 주석)
  const recommendationText = `${statusData?.name || '부모님'} 어르신의 오늘 오전 실내 움직임 수치가 평소 대비 약 10% 감소했습니다. 가벼운 거실 걷기 활동을 유도하시거나 실내 온습도를 확인해 주실 것을 권장합니다.`;

  return (
    <div className="space-y-4 font-sans">
      
      {/* [추가] 1. 부모님 프로필 사진 및 기저질환 필터링 상자 */}
      <section className="bg-surface rounded-md p-4 shadow-sm flex items-center justify-between border border-slate-100">
        <div className="flex items-center gap-3">
          {/* 프로필 이미지 URL 적용 (구글 드라이브나 클라우드 주소 대응) */}
          <img 
            src={statusData?.profileImageUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100"} 
            alt="부모님 프로필" 
            className="w-12 h-12 rounded-full object-cover border-2 border-primary/20 shadow-inner"
          />
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {statusData?.name || '부모님'} 어르신 -- 동적 이름 바인딩 (한국어 주석)
            </h3>
            <p className="text-[10px] text-mute flex items-center gap-1 mt-1 font-medium bg-red-50 text-red-600 px-2 py-0.5 rounded-full inline-block">
              <HeartPulse className="w-3 h-3 text-red-500 fill-current" />
              특이사항: {statusData?.medicalConditions || '당뇨 및 기저질환 관리'}
            </p>
            {/* [추가] 구글 주소 텍스트 상시 노출 적용 */}
            {statusData?.address && (
              <p className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-1.5 font-medium truncate max-w-[200px]" title={statusData.address}>
                <MapPin className="w-3 h-3 text-primary inline" />
                {statusData.address}
              </p>
            )}
          </div>
        </div>
        
        {/* [추가] 3. 자택 GPS 좌표 연동 (구글 맵 단축 링크 연동 핀 버튼) */}
        {statusData?.latitude && (
          <a 
            href={`https://maps.google.com/?q=${statusData.latitude},${statusData.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-primary/10 text-primary hover:bg-primary/20 rounded-full transition-colors flex items-center justify-center active:scale-95 transition-transform shadow-sm"
            title="부모님 자택 지도 좌표 확인"
          >
            <MapPin className="w-5 h-5" />
          </a>
        )}
      </section>

      {/* 2. 메인 실시간 안전 상태 카드 */}
      <section className="bg-surface rounded-md p-5 shadow-sm border border-slate-100">
        {/* SAFE 또는 DANGER 상태 명시 */}
        <div className="flex items-baseline justify-between">
          <h2 className={`${statusColorClass} text-[28px] font-black tracking-tight`}>
            {statusData?.status}
          </h2>
          <span className="text-[10px] text-mute font-bold bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            WiFi CSI 파형 감지 중
          </span>
        </div>
        
        {/* 마지막 활동 장소 및 시간 경과 안내 */}
        <p className="text-mute text-[12px] mt-1 font-medium">
          최종 활동 구역: {statusData?.location || '거실'} ({statusData?.minutesAgo || 0}분 전 감지)
        </p>
        
        {/* 구분 구분선 */}
        <div className="h-px bg-canvas my-4 w-full"></div>
  
        {/* 내부 활동 내역 리스트 컴포넌트에 로그를 그대로 전파하여 조립합니다. */}
        <ActivityList logs={logs} />
      </section>

      {/* [추가] 3. 기획 지침 1번(추천시스템 건강 가이드 제안) 맞춤형 안내 카드 */}
      <section className="bg-gradient-to-br from-primary/5 to-safe/5 border border-primary/10 rounded-md p-4 shadow-sm">
        <h4 className="text-[11px] font-bold text-primary flex items-center gap-1.5 mb-1.5 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary fill-current animate-pulse" />
          AI 안심 케어 처방전 (추천시스템)
        </h4>
        <p className="text-slate-700 text-xs leading-relaxed font-semibold">
          {statusData?.recommendationText || recommendationText}
        </p>
      </section>

    </div>
  );
}
