(function () {
  const PIXEL_PALETTE = ["#161b22", "#1c232d", "#212834", "#263040", "#1e293b"];

  window.playPixelReveal = function () {
    const rawData = sessionStorage.getItem("pixelTransitionData");
    if (!rawData) return;
    sessionStorage.removeItem("pixelTransitionData");

    let data;
    try {
      data = JSON.parse(rawData);
    } catch (e) {
      return;
    }
    if (!data || !data.active) return;

    const oldOverlay = document.getElementById("pixel-reveal-overlay");
    if (oldOverlay) oldOverlay.remove();

    const cols = data.cols;
    const rows = data.rows;

    const overlay = document.createElement("div");
    overlay.id = "pixel-reveal-overlay";
    Object.assign(overlay.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100vw",
      height: "100vh",
      zIndex: "99999",
      pointerEvents: "none",
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gridTemplateRows: `repeat(${rows}, 1fr)`
    });

    const viewW = document.documentElement.clientWidth;
    const viewH = document.documentElement.clientHeight;
    const centerX = viewW / 2;
    const centerY = viewH / 2;
    const maxDist = Math.hypot(centerX, centerY);
    const cells = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement("div");
        Object.assign(cell.style, {
          // index.html과 100% 동일한 색상 패턴 매칭
          backgroundColor: PIXEL_PALETTE[(r * 3 + c) % PIXEL_PALETTE.length],
          border: "1px solid rgba(255, 255, 255, 0.03)",
          borderRadius: "2px",
          opacity: "1",
          transform: "scale(1.03) rotate(0deg)",
          transition: "transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.26s ease-in"
        });
        overlay.appendChild(cell);

        const cellCenterX = (c + 0.5) * (viewW / cols);
        const cellCenterY = (r + 0.5) * (viewH / rows);
        const dist = Math.hypot(cellCenterX - centerX, cellCenterY - centerY);
        const delay = (dist / maxDist) * 260 + Math.random() * 140;

        cells.push({ el: cell, delay });
      }
    }

    (document.body || document.documentElement).appendChild(overlay);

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
  };

  window.playPixelReveal();
})();