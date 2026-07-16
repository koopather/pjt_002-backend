// [데이터 레이어] 기기 관리 데이터 (API 실연동)
// 💡 REST API 연동: 가짜 데이터(Mocking) 대신 실제 가동 중인 백엔드 서버(FastAPI)와 통신하여 기기 정보를 제어합니다. (한국어 주석)

// [동적 URL 분기 적용]: 로컬 구동 시와 외부 공유 터널(localtunnel) 구동 시 통신 목적지를 동적으로 결정합니다. (한국어 주석)
const BASE_URL = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:8000/api/v1'
  : 'https://jciucr-ip-118-235-10-100.tunnelmole.net/api/v1'; // 백엔드 외부 tunnelmole API 기본 주소 설정 (한국어 주석)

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
