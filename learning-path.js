/* ========================================
   学习路径 - 阶段卡片（与 examples.js initExampleCards 相同逻辑）
   ======================================== */
(function initLearningPathCards() {
  const cards = document.querySelectorAll('.examples-section--learning .example-card');

  cards.forEach((card) => {
    const header = card.querySelector('.example-header');
    if (!header) return;

    header.style.cursor = 'pointer';

    header.addEventListener('click', () => {
      const content = card.querySelector('.example-content');
      if (!content) return;

      const isExpanded = card.classList.contains('example-card--expanded');

      if (isExpanded) {
        card.classList.remove('example-card--expanded');
        content.style.maxHeight = '0';
      } else {
        card.classList.add('example-card--expanded');
        content.style.maxHeight = content.scrollHeight + 'px';
      }

      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
})();
