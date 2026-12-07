(function () {
  const PIXEL_PALETTE = ["#161b22", "#1c232d", "#212834", "#263040", "#1e293b"];

  function playPixelReveal() {
    if (sessionStorage.getItem("pixelTransitionActive") !== "true") return;
    sessionStorage.removeItem("pixelTransitionActive");

    // 기존에 남아있을 수 있는 오버레이 제거
    const oldOverlay = document.getElementById("pixel-reveal-overlay");
    if (oldOverlay) oldOverlay.remove();

    const overlay = document.createElement("div");
    overlay.id = "pixel-reveal-overlay";
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "99999",
      pointerEvents: "none",
      display: "grid"
    });

    const cellSize = 48;
    const cols = Math.ceil(window.innerWidth / cellSize);
    const rows = Math.ceil(window.innerHeight / cellSize);

    overlay.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    overlay.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const maxDist = Math.hypot(centerX, centerY);
    const cells = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement("div");
        Object.assign(cell.style, {
          backgroundColor: PIXEL_PALETTE[(r * 3 + c) % PIXEL_PALETTE.length],
          border: "1px solid rgba(255, 255, 255, 0.03)",
          borderRadius: "2px",
          opacity: "1",
          transform: "scale(1.03) rotate(0deg)",
          transition: "transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.26s ease-in"
        });
        overlay.appendChild(cell);

        // 화면 중앙에서 바깥쪽으로 뾰로롱 사라지도록 딜레이 계산
        const cellCenterX = (c + 0.5) * (window.innerWidth / cols);
        const cellCenterY = (r + 0.5) * (window.innerHeight / rows);
        const dist = Math.hypot(cellCenterX - centerX, cellCenterY - centerY);
        const delay = (dist / maxDist) * 260 + Math.random() * 140;

        cells.push({ el: cell, delay });
      }
    }

    // body가 아직 완전히 파싱되기 전에도 즉시 덮을 수 있도록 documentElement에 부착
    (document.body || document.documentElement).appendChild(overlay);

    // 한 프레임 뒤 순차적으로 알갱이 축소 및 소멸 시작
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        let maxFinishTime = 0;
        cells.forEach(({ el, delay }) => {
          if (delay > maxFinishTime) maxFinishTime = delay;
          setTimeout(() => {
            el.style.opacity = "0";
            el.style.transform = "scale(0.15) rotate(-8deg)";
          }, delay);
        });

        setTimeout(() => {
          overlay.remove();
        }, maxFinishTime + 360);
      });
    });
  }

  // 일반 페이지 로드 및 뒤로가기(bfcache) 모두 대응
  if (document.readyState === "loading") {
    playPixelReveal();
  } else {
    playPixelReveal();
  }

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      const existing = document.getElementById("pixel-overlay");
      if (existing) {
        existing.innerHTML = "";
        existing.style.pointerEvents = "none";
      }
    }
  });
})();