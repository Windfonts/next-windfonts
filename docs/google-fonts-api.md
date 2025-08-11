# Google Fonts 风格 API 使用指南

本项目提供了与 Google Fonts 兼容的 API 接口，支持短链接和重定向功能，大幅缩短字体文件访问 URL。

## API 端点

### 1. CSS API - 完整样式表
```
GET /api/css?family={FontName}:wght@{weights}&subset={subset}&display={display}
```

### 2. 字体重定向 API - 单个字体文件
```
GET /api/css?family={FontName}&weight={weight}&style={style}&subset={subset}&format={format}
```

## 使用示例

### 基础用法

#### 1. 加载单个字体（重定向方式）
```html
<!-- 直接重定向到字体文件 -->
<link rel="stylesheet" href="/api/css?family=SourceHanSans&weight=400&subset=zh">
```

#### 2. 加载多个权重（CSS 方式）
```html
<!-- 生成完整的 CSS 样式表 -->
<link rel="stylesheet" href="/api/css?family=SourceHanSans:wght@400;700&subset=zh&display=swap">
```

#### 3. 加载多个字体家族
```html
<link rel="stylesheet" href="/api/css?family=SourceHanSans:wght@400|NotoSans:wght@300;400;700&subset=latin">
```

### 高级用法

#### 1. 字体子集优化
```html
<!-- 只加载特定文字的字体子集 -->
<link rel="stylesheet" href="/api/css?family=SourceHanSans&subset=zh&text=你好世界">
```

#### 2. 获取字体信息（JSON 格式）
```javascript
fetch('/api/css?family=SourceHanSans&weight=400&format=json')
  .then(response => response.json())
  .then(data => {
    console.log(data);
    // {
    //   "family": "SourceHanSans",
    //   "subfamily": "Regular",
    //   "weight": "400",
    //   "style": "normal",
    //   "subset": "latin",
    //   "url": "https://...",
    //   "format": "woff2"
    // }
  });
```

#### 3. 直接指定字体子族
```html
<!-- 直接使用字体的子族名 -->
<link rel="stylesheet" href="/api/css?family=SourceHanSans&subfamily=Bold&subset=zh">
```

## 参数说明

### CSS API 参数

| 参数 | 必需 | 说明 | 示例 |
|------|------|------|------|
| `family` | ✅ | 字体家族名，多个用 `|` 分隔 | `SourceHanSans:wght@400\|NotoSans:wght@700` |
| `subset` | ❌ | 字符子集 | `latin`, `zh`, `chinese` (默认: `latin`) |
| `display` | ❌ | 字体显示策略 | `swap`, `block`, `fallback` (默认: `swap`) |
| `text` | ❌ | 字体子集优化文本 | `Hello World` |

### 字体重定向 API 参数

| 参数 | 必需 | 说明 | 示例 |
|------|------|------|------|
| `family` | ✅ | 字体家族名 | `SourceHanSans` |
| `weight` | ❌ | 字体权重 | `100`, `400`, `700` (默认: `400`) |
| `style` | ❌ | 字体样式 | `normal`, `italic` (默认: `normal`) |
| `subset` | ❌ | 字符子集 | `latin`, `zh`, `chinese` (默认: `latin`) |
| `subfamily` | ❌ | 直接指定字体子族 | `Regular`, `Bold`, `Light` |
| `format` | ❌ | 响应格式 | `redirect`, `css`, `json` (默认: `redirect`) |
| `text` | ❌ | 字体子集优化文本 | `Hello World` |

## 字体权重映射

| 权重值 | 对应子族名 |
|--------|------------|
| 100 | Thin, ExtraLight, UltraLight |
| 200 | ExtraLight, UltraLight, Light |
| 300 | Light, Book |
| 400 | Regular, Normal, Book |
| 500 | Medium |
| 600 | SemiBold, DemiBold |
| 700 | Bold |
| 800 | ExtraBold, UltraBold |
| 900 | Black, Heavy |

## 字符子集支持

| 子集名 | 说明 | Unicode 范围 |
|--------|------|---------------|
| `latin` | 拉丁字符 | U+0000-00FF, U+0131, U+0152-0153... |
| `latin-ext` | 扩展拉丁字符 | U+0100-024F, U+0259, U+1E00-1EFF... |
| `chinese` / `zh` | 中文字符 | U+4E00-9FFF, U+3400-4DBF... |
| `cyrillic` | 西里尔字符 | U+0301, U+0400-045F... |
| `greek` | 希腊字符 | U+0370-03FF |
| `vietnamese` | 越南语字符 | U+0102-0103, U+0110-0111... |

## 性能优化

### 1. 重定向模式（推荐）
- 服务器只处理重定向，不传输字体文件
- 浏览器直接从 OSS 获取资源
- 带宽消耗接近零
- 支持 CDN 缓存

### 2. 字体子集优化
- 使用 `text` 参数只加载需要的字符
- 可减少字体文件大小 90%
- 适用于标题、Logo 等固定文本

### 3. 缓存策略
- CSS 响应缓存 24 小时
- 支持浏览器和 CDN 缓存
- 字体文件永久缓存

## 迁移指南

### 从原有 URL 迁移

**原有方式：**
```
https://oss.example.com/fonts/SourceHanSans/Regular/web/font.css
```

**新方式：**
```
/api/css?family=SourceHanSans&subfamily=Regular&subset=zh
```

### 从 Google Fonts 迁移

**Google Fonts：**
```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&display=swap" rel="stylesheet">
```

**本项目：**
```html
<link href="/api/css?family=Noto+Sans:wght@400;700&display=swap" rel="stylesheet">
```

## 错误处理

### 常见错误响应

```json
// 字体未找到
{
  "error": "Font not found: FontName"
}

// 缺少必需参数
{
  "error": "Missing family parameter"
}

// 没有匹配的字体变体
{
  "error": "No matching font variant found"
}
```

### HTTP 状态码

- `200` - 成功
- `302` - 重定向到字体文件
- `400` - 请求参数错误
- `404` - 字体未找到
- `500` - 服务器内部错误

## 最佳实践

1. **优先使用重定向模式**：减少服务器带宽消耗
2. **合理使用字体子集**：为固定文本使用 `text` 参数
3. **指定 `display=swap`**：提升页面加载性能
4. **使用语义化的子集名**：`zh` 用于中文，`latin` 用于英文
5. **缓存字体信息**：避免重复的 API 调用

## 兼容性

- 完全兼容 Google Fonts CSS API v2 语法
- 支持所有现代浏览器
- 向后兼容原有的直接 OSS 访问方式
- 支持渐进式迁移