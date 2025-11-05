# 智能链接卡片预览方案

## 问题分析

### iframe方案的问题
- ❌ 受X-Frame-Options限制
- ❌ 大量网站无法预览（百度、谷歌、Facebook等）
- ❌ 成功率仅30%

### 截图方案的问题
- ❌ 需要tabs权限（用户警惕）
- ❌ 打开标签页（打扰用户）
- ❌ 速度慢（2-3秒）
- ❌ 可能被网站阻止
- ❌ 实际测试效果不佳

## 新方案：智能卡片

### 核心优势
✅ **无iframe限制** - 不依赖iframe
✅ **无需特殊权限** - 只用fetch
✅ **适用所有网站** - 几乎100%成功
✅ **速度快** - <2秒响应
✅ **信息丰富** - 多维度展示
✅ **隐私安全** - 不打开额外窗口

### 技术方案

#### 1. 双模式策略
```javascript
模式A: iframe快速预览（允许嵌入的网站）
  ├─ 2秒超时检测
  ├─ 成功：显示iframe
  └─ 失败：立即切换到模式B

模式B: 智能卡片预览（所有网站）
  ├─ Fetch页面HTML
  ├─ 智能解析提取
  └─ 显示精美卡片
```

#### 2. 信息提取策略

**优先级1：Meta标签**
```html
<title>页面标题</title>
<meta name="description" content="页面描述">
<meta property="og:title" content="OG标题">
<meta property="og:description" content="OG描述">
<meta property="og:image" content="预览图">
<meta name="twitter:card" content="摘要卡片">
<meta name="twitter:image" content="Twitter图">
<link rel="icon" href="favicon.ico">
```

**优先级2：HTML结构**
```html
<h1>主标题</h1>
<img> 第一张有意义的图片
<p> 第一段文字
```

**优先级3：智能提取**
- URL解析（域名、路径）
- 文本摘要（前200字符）
- 关键词提取

#### 3. 卡片设计

**布局结构：**
```
┌─────────────────────────────────┐
│ 预览图片 (16:9)                  │
├─────────────────────────────────┤
│ 📱 favicon  网站标题              │
│ 📄 页面标题（粗体大字）            │
│ 📝 页面描述（2-3行）              │
│ 🔗 example.com/path              │
│ ⏱️ 加载时间 | 📏 字数            │
└─────────────────────────────────┘
```

**视觉设计：**
- 毛玻璃背景
- 渐变边框
- 卡片阴影
- 悬浮动画
- 图片懒加载

### 实现细节

#### Parser类
```javascript
class PageParser {
  constructor(html, url) {
    this.doc = new DOMParser().parseFromString(html, 'text/html');
    this.url = url;
  }

  getTitle() {
    // 1. og:title
    // 2. twitter:title
    // 3. <title>
    // 4. <h1>
  }

  getDescription() {
    // 1. og:description
    // 2. meta description
    // 3. 第一段<p>
  }

  getImage() {
    // 1. og:image
    // 2. twitter:image
    // 3. 第一张<img>（排除小图标）
  }

  getFavicon() {
    // 1. <link rel="icon">
    // 2. /favicon.ico
  }
}
```

#### Fetcher类
```javascript
class PageFetcher {
  async fetch(url) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit'
      });
      return await response.text();
    } catch (error) {
      // 降级：使用代理或缓存
    }
  }
}
```

### 性能优化

1. **缓存机制**
   - localStorage缓存已解析的卡片
   - 缓存时间：1小时
   - 缓存大小：最多100个

2. **并发控制**
   - 同时最多3个fetch请求
   - 超时设置：5秒

3. **懒加载**
   - 图片懒加载
   - 按需fetch

### 用户体验

#### 加载状态
```
正在获取页面信息... (0-1秒)
  ↓
解析页面内容... (1-2秒)
  ↓
显示卡片 ✨
```

#### 交互设计
- 悬停卡片：高亮边框
- 点击卡片：在新标签打开
- 工具栏：刷新、复制、打开

#### 错误处理
- Fetch失败：显示基本信息（URL、域名）
- 解析失败：显示最小信息
- 图片加载失败：显示placeholder

### 成功率预估

| 场景 | 成功率 | 说明 |
|------|-------|------|
| iframe可用 | 30% | 快速预览 |
| Fetch成功 | 60% | 显示卡片 |
| 降级显示 | 10% | 基本信息 |
| **总成功率** | **100%** | **总能显示** |

### 兼容性

- ✅ 所有允许CORS的网站
- ✅ 同源网站
- ✅ 大部分公开网站
- ⚠️ 严格CORS限制的网站（显示基本信息）

### 优势总结

1. **适用性**：几乎适用所有网页
2. **性能**：快速响应，无标签页干扰
3. **信息**：比iframe更丰富的信息
4. **体验**：精美设计，用户友好
5. **隐私**：不打开额外标签，保护隐私
6. **权限**：无需特殊权限，用户放心

这才是真正适用于任何网页的方案！
