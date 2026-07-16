import React, { useState, useEffect, useRef } from 'react';
// [시각적 흔적 - API 불러오기 📡]
// 서버(Mock 데이터)로부터 실시간 모니터링 정보를 요청하는 데이터 함수들을 가져옵니다.
// [시각적 흔적 - 보호자 SMS 및 실제 전화 발신 API 임포트 완료 📡]
import { getSafetyStatus, getActivityLog, setFallDetectionStatus, sendEmergencySMS, makeEmergencyCall } from './api/dashboardApi.js';
import { getDeviceStatus, addDevice } from './api/deviceApi.js'; // [시각적 흔적 - 새 기기 등록 API 추가 📡]

// [시각적 흔적 - React용 레고 컴포넌트들 🧱]
// 각각의 UI 부품 컴포넌트들을 임포트합니다.
import TopNav from './components/TopNav.jsx';
import HeroSection from './components/HeroSection.jsx';
import StatusCard from './components/StatusCard.jsx';
import BottomNav from './components/BottomNav.jsx';
import AlertScreen from './components/AlertScreen.jsx';
import ProfileScreen from './components/ProfileScreen.jsx';
import HistoryScreen from './components/HistoryScreen.jsx'; // [시각적 흔적 - 활동 기록 화면 컴포넌트 추가 🕒]

// [시각적 흔적 - Lucide Icons 🎨]
// 기존 Feather CDN 대신 React 컴포넌트 형식의 벡터 아이콘 리소스를 가져옵니다.
import { AlertTriangle, Wrench } from 'lucide-react';

// URL 쿼리 파라미터(?subject_id=2)를 동적으로 감지하여 현재 로드할 인물의 번호를 판단하는 함수 (한국어 주석)
const getQuerySubjectId = () => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get('subject_id');
    if (sid) return parseInt(sid, 10);
  }
  return 1; // 기본값 김오목 님 (ID 1)
};

export default function App() {
  const [subjectId, setSubjectId] = useState(getQuerySubjectId()); // 다중 대상자 ID 상태값 (한국어 주석)
  const [currentTab, setCurrentTab] = useState('home'); // 현재 활성화된 탭
  const [safetyStatus, setSafetyStatus] = useState(null); // 실시간 어머님 안전 상태
  const [activityLogs, setActivityLogs] = useState([]); // 오늘 활동 일지 목록
  const [devices, setDevices] = useState([]); // 스마트 기기 연결 상태 목록
  const [loading, setLoading] = useState(true); // 로딩 화면 트리거
  const [error, setError] = useState(null); // 에러 발생 메모리
  
  // [추가] 긴급 문자가 중복으로 무한 발송되지 않도록 1회 발송 제한을 보장하는 플래그
  const [smsSent, setSmsSent] = useState(false);
  const smsSentRef = useRef(false); // 렌더링 시차 극복용 ref 레퍼런스

  // API 데이터를 로드하는 통합 함수 (실시간 비동기 백엔드 통신용)
  // isSilence가 true일 때는 사용자 화면 로딩창을 띄우지 않고 조용히 데이터만 갱신합니다.
  const loadAllData = async (isSilence = false) => {
    if (!isSilence) setLoading(true);
    setError(null);
    try {
      // 1. 실시간 안전 상태 조회
      const status = await getSafetyStatus(subjectId);
      
      // [시각적 흔적 - 실시간 상태 전환 감지 트리거]
      // 기존 상태가 SAFE(안정)였는데, CSI/UWB 센서 장치가 DANGER(위험) 신호를 보내오는 순간을 추적합니다.
      setSafetyStatus(prev => {
        if (prev && prev.status === 'SAFE' && status.status === 'DANGER') {
          // 위험 상태가 처음 확인되었을 때, 보호자 발송기가 작동하지 않았다면 자동 발송 트리거
          if (!smsSentRef.current) {
            smsSentRef.current = true;
            setSmsSent(true);
            triggerEmergencyActions(status);
          }
        }
        return status;
      });

      // 2. 오늘 활동 로그 조회
      const logs = await getActivityLog(subjectId);
      setActivityLogs(logs);

      // 3. 연결 기기 상태 조회
      const devList = await getDeviceStatus(subjectId);
      setDevices(devList);
    } catch (err) {
      console.error("데이터 로드 실패:", err);
      setError(err);
    } finally {
      if (!isSilence) setLoading(false);
    }
  };

  // [추가/수정] 🚨 긴급 비상 프로토콜 자동 실행기 (보호자 010-2704-0202로 자동 SMS, 실제 전화 발신 및 사운드 재생 - GPS 구글맵 연동)
  const triggerEmergencyActions = async (status) => {
    const guardianNumber = "010-2704-0202";
    
    // [시각적 흔적 - 주소 및 위치 좌표 구글맵 링크 자동 생성]
    const addressInfo = status.address ? `자택(${status.address})의 ` : "";
    const mapLink = status.latitude && status.longitude 
      ? ` (구조 위치: https://maps.google.com/?q=${status.latitude},${status.longitude})`
      : "";
      
    const alertMessage = `[Mother's Safety Monitor] 🚨 긴급 상황! 부모님의 ${addressInfo}${status.location || '거실'} 구역에서 낙상이 감지되었습니다. 즉시 확인해 주십시오.${mapLink}`;

    try {
      // 1. Twilio SMS 전송 🚀
      await sendEmergencySMS(guardianNumber, alertMessage, subjectId);
      
      // 2. [추가] Twilio 실제 음성 전화 통화 발신 📞 (진짜 전화벨 울림)
      await makeEmergencyCall(guardianNumber, subjectId);
      
      // 3. 사이렌 경고음 발생 (Web Audio API 사용)
      playSirenSound();
    } catch (err) {
      console.error("자동 비상 전송 중 에러:", err);
    }
  };

  // [추가] 비상 경고 비프 사이렌 소리를 브라우저 스피커로 출력하는 오디오 장치
  const playSirenSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sawtooth';
      // 800Hz에서 1200Hz로 피치를 튀게 만들어 날카로운 경고음을 냅니다.
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(1200, audioCtx.currentTime + 0.3);
      osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.6);
      
      gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    } catch (e) {
      console.warn("오디오 재생 차단됨 (브라우저 상호작용 제약):", e);
    }
  };

  // 컴포넌트 마운트 및 subjectId 변경 시 데이터 로딩 및 Polling 루프 시작 (한국어 주석)
  useEffect(() => {
    // 1회 데이터 즉시 로드
    loadAllData(false);

    // 🏃 [시각적 흔적 - 실시간 폴링 장치 장착 완료]
    // CSI/UWB 센서 장치가 갱신한 서버의 상태를 3초마다 자동으로 체크하여 연동합니다.
    const pollInterval = setInterval(() => {
      loadAllData(true);
    }, 3000);

    // 화면이 닫히거나 컴포넌트가 사라질 때 타이머 청소
    return () => clearInterval(pollInterval);
  }, [subjectId]); // 인물 ID 변경 시 즉각 폴링을 초기화하고 다시 호출

  // 낙상 상황 테스트 트리거 핸들러
  const handleTestFall = async () => {
    try {
      await setFallDetectionStatus(true, subjectId);
      await loadAllData(); // 상태 변경 후 즉시 로컬 데이터 최신화
    } catch (err) {
      console.error("낙상 시뮬레이션 오류:", err);
    }
  };

  // 긴급 상황 종료 및 일반 모니터링 복귀 핸들러
  const handleDismissAlert = async () => {
    try {
      await setFallDetectionStatus(false, subjectId);
      smsSentRef.current = false; // [추가] 다음 번 감지를 위해 전송 플래그 리셋
      setSmsSent(false);
      setCurrentTab('home'); // 복귀 시 첫 화면(홈)으로 이동
      await loadAllData();
    } catch (err) {
      console.error("경고 해제 오류:", err);
    }
  };

  // [시각적 흔적 - 신규 스마트 기기 연동 추가 핸들러 🔌]
  // 자식 컴포넌트(DeviceList)에서 호출되어 백엔드 모킹 메모리에 새 기기를 추가하고 상태를 갱신합니다.
  const handleAddDevice = async (newDevice) => {
    try {
      await addDevice(newDevice, subjectId);
      await loadAllData(); // 연동 후 전체 장치 데이터 리프레시

      // [시각적 흔적 - 기기 등록 성공 시 PWA 브라우저 푸시 알림 노출 연동 🔔]
      // 사용자가 알림 권한을 승인해둔 상태라면 서비스 워커의 showNotification을 통해 알림창을 띄워 줍니다.
      if ('serviceWorker' in navigator && Notification.permission === 'granted') {
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification('[기기 연결 성공] 🔌', {
          body: `새로운 스마트 기기 '${newDevice.name || '알 수 없는 기기'}'가 성공적으로 연동되었습니다.`,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          tag: 'device-link-success',
          data: { url: '/profile' }
        });
      }
    } catch (err) {
      console.error("기기 연동 등록 실패:", err);
    }
  };

  // 1. 로딩 화면 렌더링 (데이터 수집 중 상태)
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-surface text-mute">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium">데이터를 안전하게 가져오는 중...</p>
      </div>
    );
  }

  // 2. 에러 대응 렌더링 (서버 연결 실패 등 비상 상황 발생 시)
  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-surface text-alert p-6 text-center">
        <AlertTriangle className="w-12 h-12 mb-2 text-alert mx-auto" />
        <p className="font-bold mb-2">오류가 발생했습니다</p>
        <p className="text-xs text-mute">{error.message || '데이터를 불러올 수 없습니다.'}</p>
        <p className="mt-2 text-[10px] text-mute opacity-60">ID: {subjectId}</p>
        <button 
          onClick={() => loadAllData()} 
          className="mt-4 px-4 py-2 bg-primary text-white rounded-md text-sm font-bold hover:opacity-90 active:scale-95 transition-transform"
        >
          다시 시도
        </button>
      </div>
    );
  }

  // 3. 낙상 긴급 대피 상태 (DANGER 상태일 경우 모달 덮어쓰기)
  const isDanger = safetyStatus?.status === 'DANGER';
  if (isDanger) {
    return (
      <AlertScreen 
        statusData={safetyStatus} 
        onDismiss={handleDismissAlert} 
      />
    );
  }

  // 4. 일반 화면 구성 (SAFE 등 평화로운 모니터링 상태)
  return (
    <div className="relative w-full h-full flex flex-col justify-between">
      {currentTab === 'home' && (
        <>
          <TopNav onTestFall={handleTestFall} />
          <main className="flex-1 overflow-y-auto pb-24">
            <HeroSection />
            <div className="p-4 space-y-4">
              <StatusCard statusData={safetyStatus} logs={activityLogs} />
            </div>
          </main>
        </>
      )}

      {currentTab === 'profile' && (
        <main className="flex-1 overflow-y-auto pb-24">
          {/* [시각적 흔적 - 기기 관리 연동을 위한 함수 전파] */}
          <ProfileScreen devices={devices} onAddDevice={handleAddDevice} />
        </main>
      )}

      {currentTab === 'history' && (
        // [시각적 흔적 - 준비 중이던 화면을 정식으로 구현된 활동 기록(History) 화면으로 변경합니다]
        <HistoryScreen logs={activityLogs} />
      )}

      {/* 하단 탭 이동 컨트롤러 */}
      <BottomNav currentTab={currentTab} onChangeTab={setCurrentTab} />
    </div>
  );
}
