// [시각적 흔적 - PWA Web Push 구독 처리 유틸리티 모듈 📡]
// 브라우저의 알림 권한을 요청하고, Push 서버로부터 고유 디바이스 토큰(구독 정보)을 받아오는 비동기 헬퍼들입니다.

// 로컬 테스트용 기본 VAPID Public Key (공개 자물쇠)
// 실제 환경에서는 백엔드에서 발급한 키 또는 환경변수의 VITE_VAPID_PUBLIC_KEY 값을 사용해야 합니다.
const DEFAULT_VAPID_KEY = 'BI4pGjG7VpS22wS5rW1a-4B_7856oZgW12Z0YnC7U9z99gJ6W0qX7wP_165wYmG7X9z99gJ6W0qX7wP_165wYmG7';

/**
 * Base64URL 안전 문자열을 Uint8Array 바이너리 배열로 변환하는 유틸리티
 * (브라우저 PushManager가 요구하는 암호화 키 변환 규격) (한국어 주석)
 * @param {string} base64String 
 * @returns {Uint8Array}
 */
function urlB64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * 현재 브라우저의 알림 권한 상태를 조회합니다. (한국어 주석)
 * @returns {string} 'granted' (승인됨) | 'denied' (차단됨) | 'default' (승인 대기)
 */
export function getNotificationPermission() {
  if (!('Notification' in window)) {
    console.warn('이 브라우저는 알림 기능(Notification)을 지원하지 않습니다.');
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * 브라우저에 알림 권한을 정식으로 요청합니다. (한국어 주석)
 * @returns {Promise<string>} 승인된 최종 권한 상태
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    throw new Error('이 브라우저는 알림 기능을 지원하지 않습니다.');
  }
  
  const permission = await Notification.requestPermission();
  return permission;
}

/**
 * 서비스 워커에 Web Push 구독을 등록하여 디바이스 토큰(PushSubscription)을 발급받습니다. (한국어 주석)
 * @returns {Promise<PushSubscription>} 발급된 구독 정보 객체
 */
export async function subscribeUserToPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('PWA 푸시 알림 기능을 지원하지 않는 환경입니다.');
  }

  // 1. 서비스 워커가 완전히 준비(ready)될 때까지 대기
  const registration = await navigator.serviceWorker.ready;

  // 2. 이미 등록된 구독(Subscription) 정보가 있는지 확인
  let subscription = await registration.pushManager.getSubscription();

  // 3. 이미 구독 중이라면 기존 구독 정보 반환
  if (subscription) {
    return subscription;
  }

  // 4. 구독 정보가 없으면 신규 구독 신청
  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY || DEFAULT_VAPID_KEY;
  const convertedVapidKey = urlB64ToUint8Array(vapidPublicKey);

  subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true, // 사용자가 즉시 볼 수 있는 알림만 수신하겠다는 규약 (보안 필수 정책)
    applicationServerKey: convertedVapidKey // 서버 검증용 VAPID 공개 키
  });

  return subscription;
}

/**
 * 기존 PWA 푸시 알림 구독을 취소합니다. (한국어 주석)
 * @returns {Promise<boolean>} 취소 성공 여부
 */
export async function unsubscribeUserFromPush() {
  if (!('serviceWorker' in navigator)) return false;

  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();

  if (subscription) {
    return await subscription.unsubscribe();
  }
  return false;
}
