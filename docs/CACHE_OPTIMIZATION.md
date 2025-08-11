# 数据缓存优化实现

本文档说明了在 `/app/fonts/page.tsx` 页面中实现的数据缓存优化策略。

## 实现的优化

### 1. Next.js unstable_cache API

在 `app/fonts/page.tsx` 中使用了 Next.js 的 `unstable_cache` API 来缓存字体数据查询：

```typescript
const getCachedFonts = unstable_cache(
  async (): Promise<TypefaceOutput[]> => {
    // 字体数据获取逻辑
  },
  ['fonts-list'], // 缓存键
  {
    revalidate: 300, // 5分钟缓存
    tags: ['fonts', 'typefaces'], // 缓存标签
  }
);
```

### 2. 缓存标签系统

使用缓存标签 `['fonts', 'typefaces']` 来标识相关的缓存数据，便于按需重新验证。

### 3. 自动缓存失效

在 `TypefaceService` 中的数据变更操作后自动使缓存失效：

- `create()` - 创建新字体后
- `update()` - 更新字体后
- `remove()` - 删除字体后
- `batchDelete()` - 批量删除后
- `batchUpdate()` - 批量更新后

通过调用 `revalidateTag('fonts')` 和 `revalidateTag('typefaces')` 来使相关缓存失效。

## 缓存策略

### 缓存时间
- **页面级缓存**: 5分钟 (`revalidate = 300`)
- **数据查询缓存**: 5分钟 (`revalidate: 300`)
- **服务内存缓存**: 5分钟 (`CACHE_TTL = 5 * 60 * 1000`)

### 缓存失效触发
1. **时间触发**: 5分钟后自动过期
2. **数据变更触发**: 字体数据发生变化时立即失效
3. **手动触发**: 可通过 `revalidateTag()` 手动失效

## 性能优化效果

1. **减少数据库查询**: 相同请求在缓存有效期内直接返回缓存数据
2. **提升页面加载速度**: 避免重复的数据库查询和数据转换
3. **降低服务器负载**: 减少数据库连接和查询频率
4. **保证数据一致性**: 数据变更时自动更新缓存

## 使用建议

1. **监控缓存命中率**: 可通过日志监控缓存的使用情况
2. **调整缓存时间**: 根据业务需求调整 `revalidate` 时间
3. **扩展缓存标签**: 为不同类型的数据使用更细粒度的缓存标签
4. **错误处理**: 缓存失败时有降级策略，确保功能正常

## 注意事项

- `unstable_cache` 是 Next.js 的实验性 API，未来可能会有变化
- 在非 Next.js 环境中 `revalidateTag` 会静默失败，不影响功能
- 缓存失效是异步操作，可能存在短暂的数据不一致