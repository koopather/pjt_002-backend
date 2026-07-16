// [데이터 레이어 (Data Layer) - 주방]
// 💡 REST API 연동: 가짜 데이터(Mocking) 대신 실제 가동 중인 백엔드 서버(FastAPI)와 통신하여 데이터를 확보합니다. (한국어 주석)

// [동적 URL 분기 적용]: 로컬 구동 시와 외부 공유 터널(localtunnel) 구동 시 통신 목적지를 동적으로 결정합니다. (한국어 주석)
const BASE_URL = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:8000/api/v1'
  : 'https://jciucr-ip-118-235-10-100.tunnelmole.net/api/v1'; // 백엔드 외부 tunnelmole API 기본 주소 설정 (한국어 주석)

/**
 * 국내 번호를 Twilio 규격에 맞추어 글로벌 E.164 형식으로 변경하는 헬퍼 함수
 */
function formatToE164(phoneNumber) {
  const cleaned = phoneNumber.replace(/\D/g, ''); // 숫자 이외의 문자 제거
  if (cleaned.startsWith('010') && cleaned.length === 11) {
    return `+8210${cleaned.substring(3)}`;
  }
  if (phoneNumber.startsWith('+')) {
    return phoneNumber;
  }
  return `+82${cleaned}`;
}

/**
 * 대상자의 실시간 안전 상태 데이터를 백엔드로부터 가져옵니다. (실연동 - 2인 쿼리 지원) (한국어 주석)
 * @returns {Promise<Object>} 상태 데이터 객체
 */
export async function getSafetyStatus(subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/dashboard/safety-status?subject_id=${subjectId}`, {
      headers: {
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 최초 경고 페이지 자동 우회 가드 (한국어 주석)
      }
    });
    if (!response.ok) {
      throw new Error('실시간 안전 상태 조회에 실패했습니다.');
    }
    return await response.json(); // 백엔드로부터 파싱된 JSON 객체 반환 (한국어 주석)
  } catch (error) {
    console.error("안전 상태 조회 에러:", error);
    throw error;
  }
}

/**
 * [테스트 전용] 강제로 낙상 상황을 발생시키거나 복구하는 모의 감지 API 호출 (실연동 - 2인 지원) (한국어 주석)
 * @param {boolean} isFallen - true면 위험(낙상), false면 안전 상태로 변경
 */
export async function setFallDetectionStatus(isFallen, subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/test/fall-detection?subject_id=${subjectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드 (한국어 주석)
      },
      body: JSON.stringify({ isFallen })
    });
    if (!response.ok) {
      throw new Error('낙상 상태 시뮬레이션 설정에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("낙상 감지 시뮬레이션 에러:", error);
    throw error;
  }
}

/**
 * 오늘 하루의 활동 내역 리스트 데이터를 가져옵니다. (실연동 - 2인 지원) (한국어 주석)
 * @returns {Promise<Array>} 여러 활동 내역이 담긴 배열
 */
export async function getActivityLog(subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/dashboard/activity-logs?subject_id=${subjectId}`, {
      headers: {
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드 (한국어 주석)
      }
    });
    if (!response.ok) {
      throw new Error('오늘 하루 활동 로그 조회에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("활동 로그 조회 에러:", error);
    throw error;
  }
}

/**
 * 보호자에게 긴급 상황 발생 소식을 SMS로 실제로 전송하고 기록을 적재합니다. (실연동 - 2인 지원) (한국어 주석)
 * @param {string} receiver - 보호자 번호 ("010-2704-0202")
 * @param {string} message - 긴급 메시지 본문
 * @returns {Promise<Object>} 전송 결과 성공 응답 객체
 */
export async function sendEmergencySMS(receiver, message, subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/notifications/sms?subject_id=${subjectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드 (한국어 주석)
      },
      body: JSON.stringify({ receiver, message })
    });
    if (!response.ok) {
      throw new Error('긴급 SMS 발송 및 기록에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("SMS 연동 에러 발생:", error);
    throw error;
  }
}

/**
 * 보호자에게 음성 안내 전화를 실제로 발신하고 발신 내역을 적재합니다. (실연동 - 2인 지원) (한국어 주석)
 * @param {string} receiver - 전화를 받을 보호자 번호
 * @returns {Promise<Object>} 전화 발신 결과 응답 객체
 */
export async function makeEmergencyCall(receiver, subjectId = 1) {
  try {
    const response = await fetch(`${BASE_URL}/notifications/call?subject_id=${subjectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true' // localtunnel 우회 가드 (한국어 주석)
      },
      body: JSON.stringify({ receiver })
    });
    if (!response.ok) {
      throw new Error('긴급 전화 발신 및 기록에 실패했습니다.');
    }
    return await response.json();
  } catch (error) {
    console.error("긴급 전화 연동 에러 발생:", error);
    throw error;
  }
}
