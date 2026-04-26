/* ========================================
   The Web Canvas - 主交互脚本
   ======================================== */

/* ----------------------------------------
   Web Audio API - 音效系统
   ---------------------------------------- */
(function initAudioSystem() {
  // 创建音频上下文（延迟初始化，避免自动播放限制）
  let audioContext = null;
  
  // 初始化音频上下文（首次用户交互时）
  function getAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // 每次使用前确保 context 处于运行状态
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    return audioContext;
  }
  
  /**
   * 播放悬停音效 - 柔和的"波普"声
   * 使用低频正弦波，短促衰减
   */
  window.playHoverSound = function() {
    try {
      const ctx = getAudioContext();
      
      // 创建振荡器（正弦波）
      const oscillator = ctx.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(200, ctx.currentTime); // 低频 200Hz
      
      // 创建增益节点（音量控制）
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime); // 极低音量
      
      // 快速衰减，营造"波普"感
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      // 连接节点：振荡器 -> 增益 -> 输出
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // 播放并在 0.1 秒后停止
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.1);
      
    } catch (error) {
      // 静默失败，不影响用户体验
      console.debug('Audio playback failed:', error);
    }
  };
  
  /**
   * 播放打字音效 - 微弱的"滴答"声
   * 使用白噪声 + 带通滤波器模拟机械键盘
   */
  window.playTypeSound = function() {
    try {
      const ctx = getAudioContext();
      
      // 创建白噪声缓冲区
      const bufferSize = ctx.sampleRate * 0.05; // 50ms 噪声
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      // 填充白噪声数据
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      // 创建缓冲源
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      
      // 创建带通滤波器（模拟机械键盘的频率特征）
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2000, ctx.currentTime); // 中高频 2kHz
      filter.Q.setValueAtTime(10, ctx.currentTime); // 窄带通
      
      // 创建增益节点
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime); // 更低音量
      
      // 快速衰减
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      
      // 连接节点：源 -> 滤波器 -> 增益 -> 输出
      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // 播放
      source.start(ctx.currentTime);
      source.stop(ctx.currentTime + 0.05);
      
    } catch (error) {
      console.debug('Audio playback failed:', error);
    }
  };
  
  // 任意点击后确保音频上下文激活
  document.addEventListener('click', () => {
    getAudioContext();
  });
})();

/* ----------------------------------------
   行为感知 UI - 滚动速度检测
   ---------------------------------------- */
(function initScrollBehavior() {
  let lastScrollTop = 0;
  let lastScrollTime = Date.now();
  let scrollTimeout = null;
  
  // 滚动速度阈值（像素/毫秒）- 提高阈值，降低敏感度
  const SPEED_THRESHOLD = 5; // 从 2 提高到 5，需要更快的滚动才会触发
  
  // 防抖延迟（毫秒）- 缩短延迟，更快恢复显示
  const DEBOUNCE_DELAY = 100; // 从 200 减少到 100
  
  // 节流间隔（毫秒）
  const THROTTLE_INTERVAL = 100;
  
  let isThrottled = false;
  
  function handleScroll() {
    // 节流控制 - 限制执行频率
    if (isThrottled) return;
    
    isThrottled = true;
    setTimeout(() => {
      isThrottled = false;
    }, THROTTLE_INTERVAL);
    
    // 使用 requestAnimationFrame 优化性能
    requestAnimationFrame(() => {
      const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const currentTime = Date.now();
      
      // 计算滚动距离和时间差
      const scrollDistance = Math.abs(currentScrollTop - lastScrollTop);
      const timeDiff = currentTime - lastScrollTime;
      
      // 计算滚动速度（像素/毫秒）
      const scrollSpeed = timeDiff > 0 ? scrollDistance / timeDiff : 0;
      
      // 如果滚动速度超过阈值，添加快速滚动类
      if (scrollSpeed > SPEED_THRESHOLD) {
        document.body.classList.add('fast-scroll');
      }
      
      // 更新记录
      lastScrollTop = currentScrollTop;
      lastScrollTime = currentTime;
      
      // 清除之前的定时器
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      
      // 防抖 - 停止滚动后 200ms 移除快速滚动类
      scrollTimeout = setTimeout(() => {
        document.body.classList.remove('fast-scroll');
      }, DEBOUNCE_DELAY);
    });
  }
  
  // 监听滚动事件（使用 passive 提升性能）
  window.addEventListener('scroll', handleScroll, { passive: true });
})();

/* ----------------------------------------
   打字机效果 (Typewriter Effect)
   ---------------------------------------- */
(function initTypewriter() {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;
  
  const textElement = heroTitle.querySelector('.hero-title__text');
  const cursorElement = heroTitle.querySelector('.hero-title__cursor');
  const fullText = heroTitle.getAttribute('data-text');
  
  if (!textElement || !fullText) return;
  
  let currentIndex = 0;
  const typingSpeed = 120; // 每个字符的打字速度（毫秒）
  const startDelay = 300; // 开始前的延迟
  
  // 确保文本容器初始为空
  textElement.textContent = '';
  
  // 打字机核心函数
  function typeNextCharacter() {
    if (currentIndex < fullText.length) {
      textElement.textContent += fullText.charAt(currentIndex);
      currentIndex++;
      
      // 使用 setTimeout 而非 setInterval，更精确控制
      setTimeout(typeNextCharacter, typingSpeed);
    } else {
      // 打字完成后，延迟停止光标闪烁
      setTimeout(() => {
        if (cursorElement) {
          cursorElement.style.animation = 'none';
          cursorElement.style.opacity = '0';
        }
      }, 2000);
    }
  }
  
  // 延迟启动打字机效果
  setTimeout(typeNextCharacter, startDelay);
})();

/* ----------------------------------------
   代码沙盒 (Code Sandbox)
   ---------------------------------------- */
(function initCodeSandbox() {
  const textarea = document.querySelector('.sandbox__textarea');
  const preview = document.querySelector('.sandbox__preview');
  const lineNumbers = document.getElementById('line-numbers');
  const statusEl = document.getElementById('sandbox-status');
  const clearBtn = document.getElementById('sandbox-clear');
  const resetBtn = document.getElementById('sandbox-reset');

  if (!textarea || !preview) return;

  const defaultCode = `<article style="padding: 20px; border-left: 3px solid #00ff9d;">
  <header>
    <h3 style="color: #00ff9d; margin-bottom: 10px;">语义化 HTML 示例</h3>
  </header>
  <section>
    <p style="color: #ededed; line-height: 1.6;">
      使用 &lt;article&gt;、&lt;header&gt;、&lt;section&gt; 等语义化标签，
      让你的代码更具可读性和可访问性。
    </p>
  </section>
  <footer style="margin-top: 15px; font-size: 0.875rem; color: #8a8f98;">
    <em>试着修改这段代码，看看会发生什么！</em>
  </footer>
</article>`;

  // 自动补全配置
  const autoClosePairs = {
    '<': '>',
    '"': '"',
    "'": "'",
    '(': ')',
    '[': ']',
    '{': '}',
  };

  // 常用 HTML 标签自动补全
  const htmlTags = [
    'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'a', 'img', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th',
    'form', 'input', 'button', 'label', 'select', 'option', 'textarea',
    'header', 'footer', 'main', 'nav', 'section', 'article', 'aside',
    'figure', 'figcaption', 'blockquote', 'code', 'pre', 'strong', 'em',
    'details', 'summary', 'dialog', 'video', 'audio', 'canvas', 'svg',
  ];

  // 自闭合标签
  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);

  // 更新行号
  function updateLineNumbers() {
    if (!lineNumbers) return;
    const lines = textarea.value.split('\n').length;
    lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
    // 同步滚动
    lineNumbers.scrollTop = textarea.scrollTop;
  }

  // 更新预览
  function updatePreview() {
    preview.innerHTML = textarea.value;
    // 状态提示
    if (statusEl) {
      statusEl.textContent = '已更新';
      statusEl.classList.add('is-visible');
      clearTimeout(statusEl._timer);
      statusEl._timer = setTimeout(() => statusEl.classList.remove('is-visible'), 1200);
    }
  }

  // 在光标位置插入文本
  function insertAtCursor(before, after = '') {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.slice(start, end);
    const newVal = textarea.value.slice(0, start) + before + selected + after + textarea.value.slice(end);
    textarea.value = newVal;
    // 将光标放在插入内容中间
    const newPos = start + before.length + selected.length;
    textarea.setSelectionRange(newPos, newPos);
  }

  // 键盘事件处理
  textarea.addEventListener('keydown', (e) => {

    // Tab 键 → 插入两个空格
    if (e.key === 'Tab') {
      e.preventDefault();
      insertAtCursor('  ');
      updateLineNumbers();
      return;
    }

    // Enter 键 → 自动缩进
    if (e.key === 'Enter') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = textarea.value.slice(lineStart, start);
      const indent = currentLine.match(/^(\s*)/)[1];
      insertAtCursor('\n' + indent);
      updateLineNumbers();
      updatePreview();
      return;
    }

    // 自动闭合括号/引号
    if (autoClosePairs[e.key] && e.key !== '<') {
      const close = autoClosePairs[e.key];
      // 如果选中了文字，用括号包裹
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      if (start !== end) {
        e.preventDefault();
        insertAtCursor(e.key, close);
        return;
      }
      // 如果下一个字符就是闭合符，直接跳过
      const nextChar = textarea.value[textarea.selectionStart];
      if (nextChar === close) {
        e.preventDefault();
        textarea.setSelectionRange(start + 1, start + 1);
        return;
      }
      e.preventDefault();
      insertAtCursor(e.key, close);
      return;
    }

    // < 键 → 触发标签自动补全
    if (e.key === '<') {
      // 不阻止默认，让 < 正常输入，然后在 input 事件里处理
    }

    // Backspace → 删除成对括号
    if (e.key === 'Backspace') {
      const pos = textarea.selectionStart;
      if (textarea.selectionStart === textarea.selectionEnd) {
        const prev = textarea.value[pos - 1];
        const next = textarea.value[pos];
        if (prev && autoClosePairs[prev] === next) {
          e.preventDefault();
          textarea.value = textarea.value.slice(0, pos - 1) + textarea.value.slice(pos + 1);
          textarea.setSelectionRange(pos - 1, pos - 1);
          updateLineNumbers();
          updatePreview();
          return;
        }
      }
    }

    // 音效
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') {
      if (typeof window.playTypeSound === 'function') window.playTypeSound();
    }
  });

  // input 事件：实时预览 + 行号 + 标签自动补全
  textarea.addEventListener('input', () => {
    const pos = textarea.selectionStart;
    const val = textarea.value;

    // 检测刚输入的是否是 > 结尾的完整开标签，自动插入闭合标签
    const beforeCursor = val.slice(0, pos);
    const tagMatch = beforeCursor.match(/<([a-zA-Z][a-zA-Z0-9]*)([^>]*)>$/);
    if (tagMatch) {
      const tagName = tagMatch[1].toLowerCase();
      if (!voidTags.has(tagName) && !tagMatch[2].endsWith('/')) {
        const closeTag = `</${tagName}>`;
        // 只在光标后没有闭合标签时插入
        const afterCursor = val.slice(pos);
        if (!afterCursor.startsWith(closeTag)) {
          textarea.value = val.slice(0, pos) + closeTag + val.slice(pos);
          textarea.setSelectionRange(pos, pos);
        }
      }
    }

    updateLineNumbers();
    updatePreview();
  });

  // 同步行号滚动
  textarea.addEventListener('scroll', () => {
    if (lineNumbers) lineNumbers.scrollTop = textarea.scrollTop;
  });

  // 清空按钮
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      textarea.value = '';
      preview.innerHTML = '';
      updateLineNumbers();
      textarea.focus();
    });
  }

  // 示例按钮
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      textarea.value = defaultCode;
      updatePreview();
      updateLineNumbers();
      textarea.focus();
    });
  }

  // 初始化
  setTimeout(() => {
    textarea.value = defaultCode;
    updatePreview();
    updateLineNumbers();
  }, 2000);
})();

/* ----------------------------------------
   卡片悬停音效绑定
   ---------------------------------------- */
(function initCardSounds() {
  const cards = document.querySelectorAll('.bento-card');
  
  cards.forEach(card => {
    // 绑定鼠标进入事件
    card.addEventListener('mouseenter', () => {
      if (typeof window.playHoverSound === 'function') {
        window.playHoverSound();
      }
    });
  });
})();

/* ----------------------------------------
   液态光标系统 (Liquid Cursor)
   ---------------------------------------- */
(function initLiquidCursor() {
  const cursor = document.querySelector('.liquid-cursor');
  if (!cursor) return;

  // 光标当前位置
  let mouseX = 0;
  let mouseY = 0;
  
  // 光标实际渲染位置（带缓动）
  let cursorX = 0;
  let cursorY = 0;
  
  // 缓动速度（0-1之间，越小越慢，拖尾感越强）
  const ease = 0.15;
  
  // 是否正在动画中
  let isAnimating = false;

  // 监听鼠标移动
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // 首次移动时激活光标
    if (!cursor.classList.contains('is-active')) {
      cursor.classList.add('is-active');
    }
    
    // 启动动画循环
    if (!isAnimating) {
      isAnimating = true;
      animateCursor();
    }
  });

  // 缓动动画函数
  function animateCursor() {
    // 计算缓动后的位置
    cursorX += (mouseX - cursorX) * ease;
    cursorY += (mouseY - cursorY) * ease;
    
    // 应用变换（使用 translate3d 开启硬件加速）
    cursor.style.transform = `translate3d(${cursorX - 4}px, ${cursorY - 4}px, 0)`;
    
    // 如果还在移动，继续下一帧
    if (Math.abs(mouseX - cursorX) > 0.1 || Math.abs(mouseY - cursorY) > 0.1) {
      requestAnimationFrame(animateCursor);
    } else {
      isAnimating = false;
    }
  }

  // 检测可交互元素（链接、按钮等）
  const interactiveElements = 'a, button, input, textarea, select, [role="button"], [tabindex]';
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.matches(interactiveElements)) {
      cursor.classList.add('is-hovering');
    }
  });
  
  document.addEventListener('mouseout', (e) => {
    if (e.target.matches(interactiveElements)) {
      cursor.classList.remove('is-hovering');
    }
  });

  // 鼠标离开窗口时隐藏光标
  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-active');
  });

  // 鼠标进入窗口时显示光标
  document.addEventListener('mouseenter', () => {
    cursor.classList.add('is-active');
  });
})();

/* ----------------------------------------
   后续功能将在这里添加
   ---------------------------------------- */

/* ----------------------------------------
   导航菜单交互
   ---------------------------------------- */
(function initNavigation() {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  
  if (!navToggle || !navMenu) return;
  
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    
    navToggle.setAttribute('aria-expanded', !isOpen);
    navMenu.classList.toggle('is-open');
    
    // 防止背景滚动
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });
  
  // 点击链接后关闭菜单
  const navLinks = navMenu.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });
})();

/* ----------------------------------------
   渐变光斑背景 - 鼠标跟随交互
   ---------------------------------------- */
(function initGradientBackground() {
  const interBubble = document.querySelector('.gradient-bg .interactive');
  if (!interBubble) return;

  let curX = 0;
  let curY = 0;
  let tgX = 0;
  let tgY = 0;

  const move = () => {
    curX += (tgX - curX) / 20;
    curY += (tgY - curY) / 20;
    interBubble.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
    requestAnimationFrame(move);
  };

  window.addEventListener('mousemove', event => {
    tgX = event.clientX;
    tgY = event.clientY;
  });

  move();
})();

/* ----------------------------------------
   主题切换面板
   ---------------------------------------- */
(function initThemeSwitcher() {
  const STORAGE_KEY = 'theme-preference';
  const ICONS = { light: '☀', dark: '🌙', system: '💻' };

  // 读取偏好，默认暗色模式
  let current = localStorage.getItem(STORAGE_KEY) || 'dark';

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'light') {
      root.style.colorScheme = 'light';
    } else if (theme === 'dark') {
      root.style.colorScheme = 'dark';
    } else {
      root.style.colorScheme = 'light dark';
    }
  }

  function updateUI(theme) {
    const btn = document.getElementById('theme-btn');
    if (!btn) return;
    const iconEl = btn.querySelector('.theme-switcher__icon');
    if (iconEl) iconEl.textContent = ICONS[theme] ?? ICONS.system;

    document.querySelectorAll('.theme-option').forEach(opt => {
      const isActive = opt.dataset.theme === theme;
      opt.classList.toggle('is-active', isActive);
      opt.setAttribute('aria-checked', isActive);
    });
  }

  function setTheme(theme) {
    current = theme;
    localStorage.setItem(STORAGE_KEY, theme);
    applyTheme(theme);
    updateUI(theme);
  }

  // 初始化
  applyTheme(current);
  // 等 DOM 就绪后更新 UI
  document.addEventListener('DOMContentLoaded', () => {
    updateUI(current);
    bindEvents();
  });
  // 若脚本在 DOMContentLoaded 之后执行（defer/async）
  if (document.readyState !== 'loading') {
    updateUI(current);
    bindEvents();
  }

  function bindEvents() {
    const btn = document.getElementById('theme-btn');
    const panel = document.getElementById('theme-panel');
    if (!btn || !panel) return;

    // 切换面板开关
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = panel.classList.contains('is-open');
      panel.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen);
    });

    // 选项点击
    panel.querySelectorAll('.theme-option').forEach(opt => {
      opt.addEventListener('click', () => {
        setTheme(opt.dataset.theme);
        panel.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });

    // 点击外部关闭
    document.addEventListener('click', (e) => {
      if (!btn.contains(e.target) && !panel.contains(e.target)) {
        panel.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    // 键盘 Escape 关闭
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        panel.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });

    // 监听系统主题变化（仅在 system 模式下生效）
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (current === 'system') applyTheme('system');
    });
  }
})();
