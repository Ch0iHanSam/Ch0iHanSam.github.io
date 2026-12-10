(function () {
  // 1. 오버레이 DOM 자동 생성 및 삽입
  const wipe = document.createElement('div');
  wipe.className = 'diagonal-wipe no-transition cover'; // 처음엔 화면을 덮은 상태로 시작
  document.documentElement.appendChild(wipe);

  // 2. 페이지 진입 시 오버레이 걷어내기 (Reveal)
  function revealPage() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        wipe.classList.remove('no-transition', 'cover');
        wipe.classList.add('reveal');
      });
    });
  }

  function startReveal() {
    wipe.classList.add('no-transition');
    wipe.classList.remove('reveal');
    wipe.classList.add('cover');
    revealPage();
  }

  // 일반 로드(리소스 완료 후) 및 뒤로가기(bfcache 복원) 모두 대응
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      startReveal();
    } else if (document.readyState === 'complete') {
      startReveal();
    } else {
      window.addEventListener('load', startReveal, { once: true });
    }
  });

  // 3. 페이지 이동 함수 (외부에서도 호출 가능하도록 전역 등록)
  window.navigateWithWipe = function (url) {
    if (!url) return;

    // 오른쪽 밖에서 대기 상태로 즉시 이동 후 화면 덮기
    wipe.classList.add('no-transition');
    wipe.classList.remove('reveal', 'cover');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        wipe.classList.remove('no-transition');
        wipe.classList.add('cover');

        // CSS transition 시간(550ms)과 맞춰 페이지 이동
        setTimeout(() => {
          window.location.href = url;
        }, 550);
      });
    });
  };

  // 4. 일반 <a> 태그 클릭 가로채기 (data-no-wipe 속성이 없는 내부 링크)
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