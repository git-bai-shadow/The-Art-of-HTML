/* ========================================
   标签图鉴 - 交互功能
   ======================================== */

(function initTagsGallery() {
  const searchInput = document.getElementById('tag-search');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const tagsContainer = document.getElementById('tags-container');
  const noResults = document.getElementById('no-results');
  const tagCards = document.querySelectorAll('.tag-card');
  
  let currentCategory = 'all';
  let currentSearchTerm = '';

  function buildTagExtraText(card) {
    const tagName = card.getAttribute('data-tag') || 'tag';
    const category = card.getAttribute('data-category') || 'all';
    const readableTag = `<${tagName}>`;

    let categoryHint = '建议结合语义化思路使用，避免只为样式而堆叠标签。';

    if (category === 'structure') {
      categoryHint = '它属于文档结构层，通常决定页面骨架与资源组织方式。';
    } else if (category === 'semantic') {
      categoryHint = '它强调内容语义，能帮助 SEO 与读屏器更准确理解页面结构。';
    } else if (category === 'text') {
      categoryHint = '它主要处理文本语义与排版，建议与合适的标题层级一起使用。';
    } else if (category === 'media') {
      categoryHint = '它常用于多媒体内容，建议搭配可访问性属性（如 alt、track）一起使用。';
    } else if (category === 'form') {
      categoryHint = '它属于表单交互体系，建议同时关注 label 关联、校验与键盘可用性。';
    }

    return `${readableTag} 在真实项目中非常常见。${categoryHint}`;
  }

  function ensureExpandableDetail(card) {
    if (card.querySelector('.tag-card__detail')) return;

    const detail = document.createElement('div');
    detail.className = 'tag-card__detail';
    detail.innerHTML = `
      <p class="tag-detail-text">${buildTagExtraText(card)}</p>
      <p class="tag-detail-note">小建议：先保证语义正确，再用 CSS 控制视觉效果，这样代码更稳、更易维护。</p>
    `;

    card.appendChild(detail);
  }
  
  // 搜索功能
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchTerm = e.target.value.toLowerCase().trim();
      filterTags();
      
      // 播放打字音效
      if (typeof window.playTypeSound === 'function') {
        window.playTypeSound();
      }
    });
  }
  
  // 分类筛选
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // 移除所有激活状态
      filterTabs.forEach(t => t.classList.remove('filter-tab--active'));
      
      // 添加当前激活状态
      tab.classList.add('filter-tab--active');
      
      // 更新当前分类
      currentCategory = tab.getAttribute('data-category');
      
      // 筛选标签
      filterTags();
      
      // 播放悬停音效
      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
  
  // 筛选标签函数
  function filterTags() {
    let visibleCount = 0;
    
    tagCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const tagName = card.getAttribute('data-tag');
      const tagText = card.textContent.toLowerCase();
      
      // 检查分类匹配
      const categoryMatch = currentCategory === 'all' || category === currentCategory;
      
      // 检查搜索匹配
      const searchMatch = currentSearchTerm === '' || 
                         tagName.includes(currentSearchTerm) ||
                         tagText.includes(currentSearchTerm);
      
      // 显示或隐藏卡片
      if (categoryMatch && searchMatch) {
        card.style.display = '';
        visibleCount++;
        
        // 添加淡入动画
        card.style.animation = 'none';
        setTimeout(() => {
          card.style.animation = '';
        }, 10);
      } else {
        card.style.display = 'none';
      }
    });
    
    // 显示或隐藏无结果提示
    if (visibleCount === 0) {
      noResults.style.display = 'flex';
      tagsContainer.style.display = 'none';
    } else {
      noResults.style.display = 'none';
      tagsContainer.style.display = 'grid';
    }
  }
  
  // 标签卡片点击展开详情（带展开动画）
  tagCards.forEach(card => {
    ensureExpandableDetail(card);

    card.addEventListener('click', () => {
      const detail = card.querySelector('.tag-card__detail');
      card.classList.toggle('tag-card--expanded');

      if (detail) {
        const isExpanded = card.classList.contains('tag-card--expanded');
        detail.style.maxHeight = isExpanded ? `${detail.scrollHeight}px` : '0';
      }
      
      // 播放音效
      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
  
  // 初始化：显示所有标签
  filterTags();
})();

/* ----------------------------------------
   标签卡片悬停效果增强
   ---------------------------------------- */
(function enhanceTagCards() {
  const tagCards = document.querySelectorAll('.tag-card');
  
  tagCards.forEach(card => {
    // 鼠标移动时的视差效果
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    
    // 鼠标离开时重置
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();
