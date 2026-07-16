import React, { useState, useEffect } from 'react';
import { User, Bell, BellOff, Copy, Check, ShieldAlert, Send } from 'lucide-react';
import DeviceList from './DeviceList.jsx';
// [시각적 흔적 - PWA 알림 구독 유틸리티 및 디바이스 API 임포트 📡]
import { getNotificationPermission, requestNotificationPermission, subscribeUserToPush, unsubscribeUserFromPush } from '../utils/pwaPush.js';
import { registerDeviceToken } from '../api/deviceApi.js';

// [시각적 흔적 - 마이페이지 설정 및 PWA 알림 구독 컴포넌트 👤]
// Props: 부모(App.jsx)로부터 IoT 기기 연결 리스트인 'devices' 데이터와 새 기기 연동 핸들러인 'onAddDevice'를 받습니다.
export default function ProfileScreen({ devices, onAddDevice }) {
  const [permission, setPermission] = useState('default'); // 브라우저 알림 권한 상태
  const [subscription, setSubscription] = useState(null); // Web Push 구독 정보 (디바이스 토큰)
  const [copied, setCopied] = useState(false); // 클립보드 복사 상태 토글
  const [loading, setLoading] = useState(false); // 버튼 로딩 애니메이션용
  const [apiResult, setApiResult] = useState(null); // 백엔드 등록 성공 메시지 피드백

  // 서비스 워커에 활성화된 기존 구독이 존재하는지 마운트 시 확인 (한국어 주석)
  useEffect(() => {
    // 1. 현재 권한 셋팅
    const currentPermission = getNotificationPermission();
    setPermission(currentPermission);

    // 2. 이미 활성화된 브라우저 푸시 구독이 있는지 체크
    if ('serviceWorker' in navigator && currentPermission === 'granted') {
      navigator.serviceWorker.ready.then((registration) => {
        registration.pushManager.getSubscription().then((sub) => {
          if (sub) {
            setSubscription(sub);
          }
        });
      });
    }
  }, []);

  // 🔔 브라우저 푸시 알림 신규 구독 신청 액션 (한국어 주석)
  const handleSubscribe = async () => {
    setLoading(true);
    setApiResult(null);
    try {
      // 1. 알림 권한 요청
      const newPermission = await requestNotificationPermission();
      setPermission(newPermission);

      if (newPermission !== 'granted') {
        alert('알림 권한이 승인되지 않았습니다. 브라우저 설정에서 권한을 변경해 주세요.');
        setLoading(false);
        return;
      }

      // 2. 서비스 워커를 통해 디바이스 토큰(PushSubscription) 생성 발급
      const sub = await subscribeUserToPush();
      setSubscription(sub);
    } catch (error) {
      console.error('푸시 알림 구독 에러:', error);
      alert(`알림 구독에 실패했습니다: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 🔕 알림 구독 해제 액션 (한국어 주석)
  const handleUnsubscribe = async () => {
    if (!confirm('정말 푸시 알림 수신을 해제하시겠습니까?')) return;
    setLoading(true);
    try {
      await unsubscribeUserFromPush();
      setSubscription(null);
      setApiResult(null);
      alert('푸시 알림 구독이 해제되었습니다.');
    } catch (error) {
      console.error('구독 해제 에러:', error);
      alert(`구독 해제에 실패했습니다: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 📡 디바이스 토큰(구독 정보 JSON)을 실제 백엔드 API 서버에 연동 (한국어 주석)
  const handleRegisterToken = async () => {
    if (!subscription) return;
    setLoading(true);
    setApiResult(null);
    try {
      // deviceApi에 정의된 registerDeviceToken 호출
      const response = await registerDeviceToken(subscription, 1); // 1번 김오목 대상자 기준 연동
      setApiResult({
        success: true,
        message: response.message || '백엔드 서버에 기기 토큰이 성공적으로 연동되었습니다.'
      });
    } catch (error) {
      setApiResult({
        success: false,
        message: error.message || '서버 연동 중 에러가 발생했습니다.'
      });
    } finally {
      setLoading(false);
    }
  };

  // 📋 디바이스 토큰 JSON 클립보드 복사 (한국어 주석)
  const handleCopyToken = () => {
    if (!subscription) return;
    const tokenStr = JSON.stringify(subscription, null, 2);
    navigator.clipboard.writeText(tokenStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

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

        {/* [시각적 흔적 - PWA 알림 디바이스 토큰 관리 제어 센터 카드 🔔] */}
        <section className="bg-surface rounded-md p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-canvas pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-primary/10 rounded-md">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-ink text-[15px] font-bold">PWA 푸시 알림 설정</h3>
            </div>
            {/* 권한에 따른 상태 표시 배지 */}
            <div>
              {permission === 'granted' ? (
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
                  수신 중 (승인됨)
                </span>
              ) : permission === 'denied' ? (
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-rose-500/10 text-rose-500 rounded-full border border-rose-500/20">
                  알림 차단됨
                </span>
              ) : (
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20">
                  설정 대기
                </span>
              )}
            </div>
          </div>

          <p className="text-mute text-[12px] leading-relaxed">
            비상 낙상 사고나 기기 장애 감지 시 스마트폰 홈 화면 외부 백그라운드에서도 실시간으로 안전 경보 푸시 알림을 전달받을 수 있습니다.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {subscription ? (
              <button
                onClick={handleUnsubscribe}
                disabled={loading}
                className="flex items-center justify-center space-x-2 px-4 py-2.5 border border-alert/20 bg-alert/5 hover:bg-alert/10 text-alert rounded-md text-[13px] font-bold transition-all disabled:opacity-50"
              >
                <BellOff className="w-4 h-4" />
                <span>알림 구독 해제</span>
              </button>
            ) : (
              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="col-span-2 flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-md text-[13px] font-bold shadow-sm transition-all disabled:opacity-50 active:scale-95"
              >
                <Bell className="w-4 h-4" />
                <span>실시간 알림 구독 신청</span>
              </button>
            )}

            {subscription && (
              <button
                onClick={handleRegisterToken}
                disabled={loading}
                className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md text-[13px] font-bold shadow-sm transition-all disabled:opacity-50 active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>서버에 토큰 등록</span>
              </button>
            )}
          </div>

          {/* 디바이스 토큰(PushSubscription JSON) 정보 뷰어 영역 */}
          {subscription && (
            <div className="bg-canvas border border-canvas rounded-md p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-ink text-[12px] font-bold flex items-center space-x-1.5">
                  <span>🔑 발급된 디바이스 토큰 정보</span>
                </span>
                <button
                  onClick={handleCopyToken}
                  className="flex items-center space-x-1 px-2 py-1 text-[11px] font-bold bg-surface hover:bg-surface/80 border border-canvas rounded text-mute hover:text-ink transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">복사 완료</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>토큰 복사</span>
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <textarea
                  readOnly
                  value={JSON.stringify(subscription, null, 2)}
                  className="w-full h-[100px] text-[11px] font-mono text-mute bg-transparent border-0 outline-none resize-none leading-relaxed overflow-y-auto"
                />
              </div>
            </div>
          )}

          {/* 백엔드 API 응답 결과 피드백 가이드 */}
          {apiResult && (
            <div className={`p-3 rounded-md border flex items-start space-x-2.5 text-[12px] leading-relaxed transition-all ${
              apiResult.success 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
            }`}>
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <span className="font-bold">{apiResult.success ? '성공' : '실패'}: </span>
                <span>{apiResult.message}</span>
              </div>
            </div>
          )}
        </section>

        {/* 기기 상태 표시 및 신규 등록을 위한 리스트 블록 */}
        <DeviceList devices={devices} onAddDevice={onAddDevice} />
        
      </main>
    </div>
  );
}

