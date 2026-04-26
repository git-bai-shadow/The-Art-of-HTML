/* ========================================
   实战案例 - 交互功能
   ======================================== */

/* ----------------------------------------
   代码复制功能
   ---------------------------------------- */
(function initCodeCopy() {
  const copyButtons = document.querySelectorAll('.code-copy');
  
  copyButtons.forEach(button => {
    button.addEventListener('click', async () => {
      const codeId = button.getAttribute('data-code');
      const codeBlock = document.getElementById(codeId);
      
      if (!codeBlock) return;
      
      const code = codeBlock.textContent;
      
      try {
        await navigator.clipboard.writeText(code);
        
        // 更新按钮文本
        const originalText = button.textContent;
        button.textContent = '✓ 已复制';
        button.style.color = 'var(--accent-neon)';
        
        // 播放音效
        if (typeof window.playHoverSound === 'function') {
          window.playHoverSound();
        }
        
        // 2秒后恢复
        setTimeout(() => {
          button.textContent = originalText;
          button.style.color = '';
        }, 2000);
        
      } catch (error) {
        console.error('复制失败:', error);
        button.textContent = '✗ 复制失败';
        
        setTimeout(() => {
          button.textContent = '复制代码';
        }, 2000);
      }
    });
  });
})();

/* ----------------------------------------
   案例卡片展开/收起
   ---------------------------------------- */
(function initExampleCards() {
  const exampleCards = document.querySelectorAll('.example-card');
  
  exampleCards.forEach(card => {
    const header = card.querySelector('.example-header');
    
    if (!header) return;
    
    // 添加点击事件
    header.style.cursor = 'pointer';
    
    header.addEventListener('click', () => {
      const content = card.querySelector('.example-content');
      const tips = card.querySelector('.example-tips');
      
      if (!content) return;
      
      // 切换展开状态
      const isExpanded = card.classList.contains('example-card--expanded');
      
      if (isExpanded) {
        card.classList.remove('example-card--expanded');
        content.style.maxHeight = '0';
        if (tips) tips.style.maxHeight = '0';
      } else {
        card.classList.add('example-card--expanded');
        content.style.maxHeight = content.scrollHeight + 'px';
        if (tips) tips.style.maxHeight = tips.scrollHeight + 'px';
      }
      
      // 播放音效
      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
  
  // 默认展开第一个案例
  if (exampleCards.length > 0) {
    const firstCard = exampleCards[0];
    const content = firstCard.querySelector('.example-content');
    const tips = firstCard.querySelector('.example-tips');
    
    firstCard.classList.add('example-card--expanded');
    if (content) content.style.maxHeight = content.scrollHeight + 'px';
    if (tips) tips.style.maxHeight = tips.scrollHeight + 'px';
  }
})();

/* ----------------------------------------
   代码高亮（简单实现）
   ---------------------------------------- */
(function initCodeHighlight() {
  const codeBlocks = document.querySelectorAll('.code-block code');
  
  codeBlocks.forEach(block => {
    let html = block.innerHTML;
    
    // 高亮标签
    html = html.replace(/&lt;(\/?[\w-]+)([^&gt;]*)&gt;/g, (match, tag, attrs) => {
      return `<span class="code-tag">&lt;${tag}</span><span class="code-attr">${attrs}</span><span class="code-tag">&gt;</span>`;
    });
    
    // 高亮属性值
    html = html.replace(/="([^"]*)"/g, '=<span class="code-string">"$1"</span>');
    
    // 高亮注释
    html = html.replace(/(&lt;!--.*?--&gt;)/g, '<span class="code-comment">$1</span>');
    
    block.innerHTML = html;
  });
})();

/* ----------------------------------------
   挑战卡片悬停效果
   ---------------------------------------- */
(function initChallengeCards() {
  const challengeCards = document.querySelectorAll('.challenge-card');
  
  challengeCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
})();
