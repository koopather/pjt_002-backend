// [데이터 레이어] 기기 관리 데이터 (API 실연동) - git config 수정 후 push 재테스트 (한국어 주석)
// 💡 REST API 연동: 가짜 데이터(Mocking) 대신 실제 가동 중인 백엔드 서버(FastAPI)와 통신하여 기기 정보를 제어합니다. (한국어 주석)

// [시각적 흔적 - 하드코딩 대신 환경변수 VITE_API_BASE_URL을 사용하도록 수정 완료] (한국어 주석)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

/**
 * 기기 상태를 조회하는 함수 (실연동 - 2인 지원) (한국어 주석)
 * @returns {Promise<Array>} 기기 상태 목록 배열
 */
export async function getDeviceStatus(subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/devices?subject_id=${subjectId}`, {
      headers: {
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 최초 경고 페이지 자동 우회 가드 (한국어 주석)
      }
    });
    if (!response.ok) {
      throw new Error('기기 목록 상태 조회에 실패했습니다.');
    }
    return await response.json(); // 백엔드로부터 파싱된 JSON 배열 반환 (한국어 주석)
  } catch (error) {
    console.error("기기 상태 조회 에러:", error);
    throw error;
  }
}

/**
 * [시각적 흔적 - 새 기기 연동 등록 API 추가 📡]
 * 새로운 기기를 데이터베이스에 연동하여 등록합니다. (실연동 - 2인 지원) (한국어 주석)
 * @param {Object} newDevice - 등록할 신규 기기 객체
 * @returns {Promise<Object>} 추가된 기기 객체 정보
 */
export async function addDevice(newDevice, subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/devices?subject_id=${subjectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드 (한국어 주석)
      },
      body: JSON.stringify({
        name: newDevice.name,
        type: newDevice.type
      })
    });
    if (!response.ok) {
      throw new Error('신규 기기 연동 등록에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("기기 등록 에러:", error);
    throw error;
  }
}

/**
 * [시각적 흔적 - PWA 디바이스 토큰(PushSubscription) 서버 등록 API 📡]
 * 기기에서 생성한 브라우저 알림 구독 토큰(디바이스 토큰)을 백엔드 데이터베이스에 연동하여 저장합니다. (한국어 주석)
 * @param {Object} subscription - Web Push Subscription 객체
 * @param {number} subjectId - 모니터링 대상자 ID
 * @returns {Promise<Object>} 서버 처리 결과 객체
 */
export async function registerDeviceToken(subscription, subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/devices/token?subject_id=${subjectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드
      },
      body: JSON.stringify({
        subscription: subscription // PushSubscription JSON 전달
      })
    });
    if (!response.ok) {
      throw new Error('디바이스 토큰 서버 등록에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("디바이스 토큰 등록 에러:", error);
    throw error;
  }
}

