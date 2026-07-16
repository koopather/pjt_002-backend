// [시각적 흔적 - PWA 서비스 워커 백그라운드 리스너 장착 완료 🛰️]
// 서비스 워커는 브라우저 뒤편에서 상시 대기하며 푸시 알림을 가로채 사용자에게 표시해줍니다.

// 1. 서비스 워커 설치(install) 및 활성화(activate) 단계 설정
self.addEventListener('install', (event) => {
  // 새로운 서비스 워커가 발견되면 즉시 기존 워커를 대체하도록 강제합니다. (대기 상태 방지)
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // 활성화 직후 제어권을 획득하여 첫 로드 시에도 즉시 서비스 워커가 동작하게 합니다.
  event.waitUntil(self.clients.claim());
});

// 2. 푸시(Push) 알림 이벤트 가로채기
self.addEventListener('push', (event) => {
  let title = '안전 상태 모니터';
  let options = {
    body: '새로운 모니터링 경보가 발생했습니다. 앱을 확인해주세요.',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200],
    data: {
      url: '/'
    }
  };

  if (event.data) {
    try {
      const data = event.data.json();
      title = data.title || title;
      options = {
        ...options,
        body: data.body || options.body,
        icon: data.icon || options.icon,
        badge: data.badge || options.badge,
        data: data.data || options.data
      };
    } catch (e) {
      // JSON 파싱 실패 시 단순 텍스트로 알림 본문 채우기
      options.body = event.data.text();
    }
  }

  // 브라우저에 푸시 알림창 팝업 띄우기
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// 3. 알림 클릭 시 특정 화면 또는 앱 활성화 처리
self.addEventListener('notificationclick', (event) => {
  event.notification.close(); // 클릭한 알림창을 닫습니다.

  const targetUrl = event.notification.data?.url || '/';

  // 현재 열려 있는 탭 중 우리 웹 앱이 있는지 찾아보고, 있다면 포커스를 맞추고 없으면 새로 엽니다.
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
