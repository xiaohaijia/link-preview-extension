/**
 * 链接预览插件 V2.0 - 核心脚本
 * 功能：鼠标悬停在链接上时，智能显示可拖动、可调整大小的预览窗口
 * 新功能：拖动、调整大小、工具栏、缩放控制
 */

(function() {
  'use strict';

  // 配置参数
  const CONFIG = {
    HOVER_DELAY: 500,           // 悬停延迟时间（毫秒）
    PREVIEW_WIDTH: 700,         // 预览窗口初始宽度
    PREVIEW_HEIGHT: 500,        // 预览窗口初始高度
    MIN_WIDTH: 400,             // 最小宽度
    MIN_HEIGHT: 300,            // 最小高度
    OFFSET_X: 20,               // X轴偏移量
    OFFSET_Y: 10,               // Y轴偏移量
    ANIMATION_DURATION: 300,    // 动画持续时间
    DEFAULT_ZOOM: 100           // 默认缩放比例
  };

  // 全局变量
  let previewContainer = null;    // 预览容器
  let currentLink = null;          // 当前悬停的链接
  let currentUrl = null;           // 当前预览的URL
  let hoverTimer = null;           // 悬停计时器
  let isPreviewVisible = false;    // 预览窗口是否可见
  let currentZoom = CONFIG.DEFAULT_ZOOM;  // 当前缩放比例

  // 拖动相关变量
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartLeft = 0;
  let dragStartTop = 0;

  // 调整大小相关变量
  let isResizing = false;
  let resizeDirection = null;
  let resizeStartX = 0;
  let resizeStartY = 0;
  let resizeStartWidth = 0;
  let resizeStartHeight = 0;
  let resizeStartLeft = 0;
  let resizeStartTop = 0;

  /**
   * 初始化插件
   * 设置事件监听器和创建必要的DOM元素
   */
  function init() {
    createPreviewContainer();
    attachEventListeners();
    console.log('🔗 链接预览插件 V2.0 已启动');
  }

  /**
   * 创建预览容器的DOM结构
   */
  function createPreviewContainer() {
    // 避免重复创建
    if (document.getElementById('link-preview-container')) {
      return;
    }

    // 创建主容器
    previewContainer = document.createElement('div');
    previewContainer.id = 'link-preview-container';
    previewContainer.className = 'link-preview-hidden';
    previewContainer.style.width = `${CONFIG.PREVIEW_WIDTH}px`;
    previewContainer.style.height = `${CONFIG.PREVIEW_HEIGHT}px`;

    // 创建内部结构
    previewContainer.innerHTML = `
      <!-- 头部 - 可拖动区域 -->
      <div class="link-preview-header" data-draggable="true">
        <div class="link-preview-drag-handle">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="4" cy="4" r="1.5"/>
            <circle cx="8" cy="4" r="1.5"/>
            <circle cx="12" cy="4" r="1.5"/>
            <circle cx="4" cy="8" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="12" cy="8" r="1.5"/>
            <circle cx="4" cy="12" r="1.5"/>
            <circle cx="8" cy="12" r="1.5"/>
            <circle cx="12" cy="12" r="1.5"/>
          </svg>
        </div>
        <div class="link-preview-title">
          <span class="link-preview-icon">🔗</span>
          <span class="link-preview-url"></span>
        </div>
        <button class="link-preview-close" title="关闭 (ESC)">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 6.94l3.47-3.47a.75.75 0 111.06 1.06L9.06 8l3.47 3.47a.75.75 0 11-1.06 1.06L8 9.06l-3.47 3.47a.75.75 0 01-1.06-1.06L6.94 8 3.47 4.53a.75.75 0 011.06-1.06L8 6.94z"/>
          </svg>
        </button>
      </div>

      <!-- 工具栏 -->
      <div class="link-preview-toolbar">
        <button class="toolbar-btn" data-action="refresh" title="刷新">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 3a5 5 0 104.546 2.914.5.5 0 01.908-.417A6 6 0 118 2v1z"/>
            <path d="M8 4.466V.534a.25.25 0 01.41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 018 4.466z"/>
          </svg>
        </button>
        <button class="toolbar-btn" data-action="open" title="在新标签页打开">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6.22 8.72a.75.75 0 001.06 1.06l5.22-5.22v1.69a.75.75 0 001.5 0v-3.5a.75.75 0 00-.75-.75h-3.5a.75.75 0 000 1.5h1.69L6.22 8.72z"/>
            <path d="M3.5 6.75c0-.69.56-1.25 1.25-1.25H7A.75.75 0 007 4H4.75A2.75 2.75 0 002 6.75v4.5A2.75 2.75 0 004.75 14h4.5A2.75 2.75 0 0012 11.25V9a.75.75 0 00-1.5 0v2.25c0 .69-.56 1.25-1.25 1.25h-4.5c-.69 0-1.25-.56-1.25-1.25v-4.5z"/>
          </svg>
        </button>
        <button class="toolbar-btn" data-action="copy" title="复制链接">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4.75 3A1.75 1.75 0 003 4.75v6.5c0 .966.784 1.75 1.75 1.75h6.5A1.75 1.75 0 0013 11.25v-6.5A1.75 1.75 0 0011.25 3h-6.5z"/>
            <path d="M5.5 0A1.5 1.5 0 004 1.5V2h7.5A1.5 1.5 0 0013 3.5v7h.5A1.5 1.5 0 0015 9V1.5A1.5 1.5 0 0013.5 0h-8z" opacity="0.5"/>
          </svg>
        </button>
        <div class="toolbar-divider"></div>
        <button class="toolbar-btn" data-action="zoom-out" title="缩小">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 8a.5.5 0 01.5-.5h7a.5.5 0 010 1h-7A.5.5 0 014 8z"/>
          </svg>
        </button>
        <span class="toolbar-zoom">100%</span>
        <button class="toolbar-btn" data-action="zoom-in" title="放大">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 4a.5.5 0 01.5.5v3h3a.5.5 0 010 1h-3v3a.5.5 0 01-1 0v-3h-3a.5.5 0 010-1h3v-3A.5.5 0 018 4z"/>
          </svg>
        </button>
        <button class="toolbar-btn" data-action="zoom-reset" title="重置缩放">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM7.5 4.5v3h-3a.5.5 0 000 1h3v3a.5.5 0 001 0v-3h3a.5.5 0 000-1h-3v-3a.5.5 0 00-1 0z" opacity="0.5"/>
          </svg>
        </button>
      </div>

      <!-- 加载状态 -->
      <div class="link-preview-loading">
        <div class="link-preview-spinner"></div>
        <div class="link-preview-loading-text">加载中...</div>
      </div>

      <!-- 内容区域 -->
      <div class="link-preview-content">
        <iframe sandbox="allow-scripts allow-same-origin allow-forms" scrolling="auto"></iframe>
      </div>

      <!-- 错误状态 -->
      <div class="link-preview-error">
        <div class="link-preview-error-icon">⚠️</div>
        <div class="link-preview-error-text">无法加载预览</div>
        <div class="link-preview-error-hint">该页面可能禁止在iframe中显示</div>
        <button class="link-preview-retry-btn">重试</button>
      </div>

      <!-- 调整大小句柄 -->
      <div class="resize-handle resize-n" data-direction="n"></div>
      <div class="resize-handle resize-s" data-direction="s"></div>
      <div class="resize-handle resize-w" data-direction="w"></div>
      <div class="resize-handle resize-e" data-direction="e"></div>
      <div class="resize-handle resize-nw" data-direction="nw"></div>
      <div class="resize-handle resize-ne" data-direction="ne"></div>
      <div class="resize-handle resize-sw" data-direction="sw"></div>
      <div class="resize-handle resize-se" data-direction="se"></div>
    `;

    document.body.appendChild(previewContainer);

    // 绑定事件
    bindContainerEvents();
  }

  /**
   * 绑定预览容器的事件
   */
  function bindContainerEvents() {
    // 关闭按钮
    const closeBtn = previewContainer.querySelector('.link-preview-close');
    closeBtn.addEventListener('click', hidePreview);

    // 重试按钮
    const retryBtn = previewContainer.querySelector('.link-preview-retry-btn');
    retryBtn.addEventListener('click', () => {
      if (currentUrl) {
        loadPreview(currentUrl);
      }
    });

    // 工具栏按钮
    const toolbar = previewContainer.querySelector('.link-preview-toolbar');
    toolbar.addEventListener('click', handleToolbarClick);

    // 拖动事件
    const header = previewContainer.querySelector('.link-preview-header');
    header.addEventListener('mousedown', handleDragStart);

    // 调整大小事件
    const resizeHandles = previewContainer.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
      handle.addEventListener('mousedown', handleResizeStart);
    });
  }

  /**
   * 处理工具栏按钮点击
   * @param {MouseEvent} e - 鼠标事件
   */
  function handleToolbarClick(e) {
    const btn = e.target.closest('.toolbar-btn');
    if (!btn) return;

    const action = btn.dataset.action;
    const iframe = previewContainer.querySelector('iframe');

    switch (action) {
      case 'refresh':
        if (currentUrl) {
          loadPreview(currentUrl);
        }
        break;

      case 'open':
        if (currentUrl) {
          window.open(currentUrl, '_blank');
        }
        break;

      case 'copy':
        if (currentUrl) {
          navigator.clipboard.writeText(currentUrl).then(() => {
            showToast('链接已复制');
          });
        }
        break;

      case 'zoom-in':
        changeZoom(10);
        break;

      case 'zoom-out':
        changeZoom(-10);
        break;

      case 'zoom-reset':
        setZoom(100);
        break;
    }
  }

  /**
   * 修改缩放比例
   * @param {number} delta - 缩放变化量
   */
  function changeZoom(delta) {
    const newZoom = Math.max(50, Math.min(200, currentZoom + delta));
    setZoom(newZoom);
  }

  /**
   * 设置缩放比例
   * @param {number} zoom - 缩放比例
   */
  function setZoom(zoom) {
    currentZoom = zoom;
    const iframe = previewContainer.querySelector('iframe');
    iframe.style.transform = `scale(${zoom / 100})`;
    iframe.style.transformOrigin = 'top left';
    iframe.style.width = `${100 * (100 / zoom)}%`;
    iframe.style.height = `${100 * (100 / zoom)}%`;

    const zoomDisplay = previewContainer.querySelector('.toolbar-zoom');
    zoomDisplay.textContent = `${zoom}%`;
  }

  /**
   * 显示提示消息
   * @param {string} message - 提示内容
   */
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'link-preview-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  /**
   * 开始拖动
   * @param {MouseEvent} e - 鼠标事件
   */
  function handleDragStart(e) {
    // 只允许在header上拖动
    if (!e.target.closest('[data-draggable]') &&
        !e.target.closest('.link-preview-drag-handle')) {
      return;
    }

    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartLeft = previewContainer.offsetLeft;
    dragStartTop = previewContainer.offsetTop;

    previewContainer.classList.add('dragging');

    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);

    e.preventDefault();
  }

  /**
   * 拖动中
   * @param {MouseEvent} e - 鼠标事件
   */
  function handleDragMove(e) {
    if (!isDragging) return;

    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;

    let newLeft = dragStartLeft + deltaX;
    let newTop = dragStartTop + deltaY;

    // 边界限制
    const maxLeft = window.innerWidth - 100;  // 至少保留100px可见
    const maxTop = window.innerHeight - 50;   // 至少保留50px可见

    newLeft = Math.max(-previewContainer.offsetWidth + 100, Math.min(maxLeft, newLeft));
    newTop = Math.max(0, Math.min(maxTop, newTop));

    previewContainer.style.left = `${newLeft}px`;
    previewContainer.style.top = `${newTop}px`;
  }

  /**
   * 结束拖动
   */
  function handleDragEnd() {
    isDragging = false;
    previewContainer.classList.remove('dragging');

    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
  }

  /**
   * 开始调整大小
   * @param {MouseEvent} e - 鼠标事件
   */
  function handleResizeStart(e) {
    isResizing = true;
    resizeDirection = e.target.dataset.direction;
    resizeStartX = e.clientX;
    resizeStartY = e.clientY;
    resizeStartWidth = previewContainer.offsetWidth;
    resizeStartHeight = previewContainer.offsetHeight;
    resizeStartLeft = previewContainer.offsetLeft;
    resizeStartTop = previewContainer.offsetTop;

    previewContainer.classList.add('resizing');

    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);

    e.preventDefault();
    e.stopPropagation();
  }

  /**
   * 调整大小中
   * @param {MouseEvent} e - 鼠标事件
   */
  function handleResizeMove(e) {
    if (!isResizing) return;

    const deltaX = e.clientX - resizeStartX;
    const deltaY = e.clientY - resizeStartY;

    let newWidth = resizeStartWidth;
    let newHeight = resizeStartHeight;
    let newLeft = resizeStartLeft;
    let newTop = resizeStartTop;

    // 根据方向调整尺寸
    if (resizeDirection.includes('e')) {
      newWidth = Math.max(CONFIG.MIN_WIDTH, resizeStartWidth + deltaX);
    }
    if (resizeDirection.includes('w')) {
      newWidth = Math.max(CONFIG.MIN_WIDTH, resizeStartWidth - deltaX);
      if (newWidth > CONFIG.MIN_WIDTH) {
        newLeft = resizeStartLeft + deltaX;
      }
    }
    if (resizeDirection.includes('s')) {
      newHeight = Math.max(CONFIG.MIN_HEIGHT, resizeStartHeight + deltaY);
    }
    if (resizeDirection.includes('n')) {
      newHeight = Math.max(CONFIG.MIN_HEIGHT, resizeStartHeight - deltaY);
      if (newHeight > CONFIG.MIN_HEIGHT) {
        newTop = resizeStartTop + deltaY;
      }
    }

    previewContainer.style.width = `${newWidth}px`;
    previewContainer.style.height = `${newHeight}px`;
    previewContainer.style.left = `${newLeft}px`;
    previewContainer.style.top = `${newTop}px`;
  }

  /**
   * 结束调整大小
   */
  function handleResizeEnd() {
    isResizing = false;
    resizeDirection = null;
    previewContainer.classList.remove('resizing');

    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
  }

  /**
   * 附加事件监听器
   * 监听链接的鼠标事件、键盘事件等
   */
  function attachEventListeners() {
    // 使用事件委托监听所有链接
    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('mouseout', handleMouseOut, true);

    // 键盘ESC关闭
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isPreviewVisible) {
        hidePreview();
      }
    });

    // 点击预览窗口外部关闭
    document.addEventListener('click', (e) => {
      if (isPreviewVisible && !previewContainer.contains(e.target) && e.target !== currentLink) {
        hidePreview();
      }
    }, true);

    // 窗口大小改变时调整边界
    window.addEventListener('resize', () => {
      if (isPreviewVisible) {
        ensureWithinBounds();
      }
    });
  }

  /**
   * 确保窗口在视口内
   */
  function ensureWithinBounds() {
    const rect = previewContainer.getBoundingClientRect();
    let newLeft = rect.left;
    let newTop = rect.top;
    let changed = false;

    if (rect.right > window.innerWidth) {
      newLeft = window.innerWidth - rect.width - 20;
      changed = true;
    }
    if (rect.bottom > window.innerHeight) {
      newTop = window.innerHeight - rect.height - 20;
      changed = true;
    }
    if (rect.left < 0) {
      newLeft = 20;
      changed = true;
    }
    if (rect.top < 0) {
      newTop = 20;
      changed = true;
    }

    if (changed) {
      previewContainer.style.left = `${newLeft}px`;
      previewContainer.style.top = `${newTop}px`;
    }
  }

  /**
   * 处理鼠标移入事件
   * @param {MouseEvent} e - 鼠标事件对象
   */
  function handleMouseOver(e) {
    const link = e.target.closest('a[href]');

    // 不是链接或者是预览容器内的元素，直接返回
    if (!link || previewContainer.contains(e.target)) {
      return;
    }

    // 忽略锚点链接、邮件链接、电话链接等
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') ||
        href.startsWith('tel:') || href.startsWith('javascript:')) {
      return;
    }

    // 清除之前的计时器
    clearTimeout(hoverTimer);

    // 设置新的计时器
    currentLink = link;
    hoverTimer = setTimeout(() => {
      showPreview(link);
    }, CONFIG.HOVER_DELAY);
  }

  /**
   * 处理鼠标移出事件
   * @param {MouseEvent} e - 鼠标事件对象
   */
  function handleMouseOut(e) {
    const link = e.target.closest('a[href]');

    if (!link) return;

    // 清除计时器
    clearTimeout(hoverTimer);

    // 如果鼠标移动到预览窗口上，不关闭
    const relatedTarget = e.relatedTarget;
    if (relatedTarget && previewContainer.contains(relatedTarget)) {
      return;
    }

    // 延迟关闭，给用户时间移动到预览窗口
    setTimeout(() => {
      const isHoveringPreview = previewContainer.matches(':hover');
      if (!isHoveringPreview) {
        hidePreview();
      }
    }, 100);
  }

  /**
   * 显示预览窗口
   * @param {HTMLElement} link - 链接元素
   */
  function showPreview(link) {
    const href = link.href;
    currentUrl = href;

    // 更新URL显示
    const urlElement = previewContainer.querySelector('.link-preview-url');
    urlElement.textContent = formatUrl(href);
    urlElement.title = href;

    // 定位预览窗口（如果是第一次显示）
    if (!isPreviewVisible) {
      positionPreview(link);
    }

    // 显示容器
    previewContainer.classList.remove('link-preview-hidden');
    previewContainer.classList.add('link-preview-visible');
    isPreviewVisible = true;

    // 重置缩放
    setZoom(100);

    // 显示加载状态
    showLoading();

    // 加载预览内容
    loadPreview(href);
  }

  /**
   * 隐藏预览窗口
   */
  function hidePreview() {
    if (!isPreviewVisible) return;

    previewContainer.classList.remove('link-preview-visible');
    previewContainer.classList.add('link-preview-hidden');
    isPreviewVisible = false;
    currentLink = null;
    currentUrl = null;

    // 清空iframe
    setTimeout(() => {
      const iframe = previewContainer.querySelector('iframe');
      if (iframe) {
        iframe.src = 'about:blank';
      }
    }, CONFIG.ANIMATION_DURATION);
  }

  /**
   * 智能定位预览窗口
   * 根据鼠标位置和视口边界自动调整位置
   * @param {HTMLElement} link - 链接元素
   */
  function positionPreview(link) {
    const rect = link.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = previewContainer.offsetWidth;
    const height = previewContainer.offsetHeight;

    let left = rect.right + CONFIG.OFFSET_X;
    let top = rect.top + CONFIG.OFFSET_Y;

    // 右侧空间不足，显示在左侧
    if (left + width > viewportWidth - 20) {
      left = rect.left - width - CONFIG.OFFSET_X;
    }

    // 左侧仍然不足，居中显示
    if (left < 20) {
      left = (viewportWidth - width) / 2;
    }

    // 底部空间不足，向上调整
    if (top + height > viewportHeight - 20) {
      top = viewportHeight - height - 20;
    }

    // 顶部空间不足
    if (top < 20) {
      top = 20;
    }

    // 应用位置（使用fixed定位）
    previewContainer.style.left = `${left}px`;
    previewContainer.style.top = `${top}px`;
  }

  /**
   * 显示加载状态
   */
  function showLoading() {
    previewContainer.classList.remove('link-preview-loaded', 'link-preview-error-state');
    previewContainer.classList.add('link-preview-loading-state');
  }

  /**
   * 显示加载完成状态
   */
  function showLoaded() {
    previewContainer.classList.remove('link-preview-loading-state', 'link-preview-error-state');
    previewContainer.classList.add('link-preview-loaded');
  }

  /**
   * 显示错误状态
   */
  function showError() {
    previewContainer.classList.remove('link-preview-loading-state', 'link-preview-loaded');
    previewContainer.classList.add('link-preview-error-state');
  }

  /**
   * 加载预览内容
   * @param {string} url - 要预览的URL
   */
  function loadPreview(url) {
    const iframe = previewContainer.querySelector('iframe');

    // 设置超时检测
    const loadTimeout = setTimeout(() => {
      showError();
    }, 10000); // 10秒超时

    // 监听加载完成
    iframe.onload = () => {
      clearTimeout(loadTimeout);
      showLoaded();
    };

    // 监听加载错误
    iframe.onerror = () => {
      clearTimeout(loadTimeout);
      showError();
    };

    // 开始加载
    try {
      iframe.src = url;
    } catch (error) {
      console.error('加载预览失败:', error);
      showError();
    }
  }

  /**
   * 格式化URL显示
   * 截断过长的URL
   * @param {string} url - 完整URL
   * @returns {string} - 格式化后的URL
   */
  function formatUrl(url) {
    try {
      const urlObj = new URL(url);
      let displayUrl = urlObj.hostname + urlObj.pathname;

      // 如果太长，截断中间部分
      if (displayUrl.length > 60) {
        displayUrl = displayUrl.substring(0, 30) + '...' + displayUrl.substring(displayUrl.length - 27);
      }

      return displayUrl;
    } catch {
      return url.substring(0, 60) + (url.length > 60 ? '...' : '');
    }
  }

  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
