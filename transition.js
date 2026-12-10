(function () {
  // 1. 오버레이 DOM 자동 생성 및 삽입
  const wipe = document.createElement('div');
  wipe.className = 'diagonal-wipe no-transition cover';
  document.documentElement.appendChild(wipe);

  let isRevealed = false;

  // 2. 페이지 진입 시 오버레이 걷어내기 (Reveal)
  function startReveal() {
    if (isRevealed) return;
    isRevealed = true;

    wipe.classList.add('no-transition');
    wipe.classList.remove('reveal');
    wipe.classList.add('cover');

    // 강제 리플로우로 초기 cover 상태 확정
    void wipe.offsetWidth;

    requestAnimationFrame(() => {
      wipe.classList.remove('no-transition', 'cover');
      wipe.classList.add('reveal');
    });
  }

  // 뒤로가기(bfcache) 복원 시 플래그 초기화 후 다시 걷어내기
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      isRevealed = false;
      startReveal();
    } else if (document.readyState === 'complete') {
      startReveal();
    }
  });

  // 일반 로드 완료 시 실행
  window.addEventListener('load', startReveal, { once: true });

  // 외부 CDN(Tailwind 등)이 느리거나 이미 완료된 경우를 대비한 안전 폴백 (최대 300ms 후 무조건 열림)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(startReveal, 150);
    });
  } else {
    setTimeout(startReveal, 150);
  }

  // 3. 페이지 이동 함수
  window.navigateWithWipe = function (url) {
    if (!url) return;

    wipe.classList.add('no-transition');
    wipe.classList.remove('reveal', 'cover');
    void wipe.offsetWidth;

    requestAnimationFrame(() => {
      wipe.classList.remove('no-transition');
      wipe.classList.add('cover');

      setTimeout(() => {
        window.location.href = url;
      }, 550);
    });
  };

  // 4. 일반 <a> 태그 클릭 가로채기
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('http') ||
      link.target === '_blank' ||
      link.hasAttribute('data-no-wipe')
    ) {
      return;
    }

    e.preventDefault();
    window.navigateWithWipe(href);
  });
})();