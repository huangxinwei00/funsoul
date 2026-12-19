# 有趣的灵魂（fun-soul）

> 会说话 · 会听话 · 会思考 · 有主见

一个纯前端、全中文、可离线使用的读物与互动练习站点，支持 PWA 与 Capacitor Android 打包。面向青年、中年、老年读者，案例覆盖校园、职场、家庭与社交。

## 技术栈

- **VitePress + Vue 3 + TypeScript**
- **本地 KaTeX + 本地 Mermaid**（零 CDN 外链，完全离线可用）
- **PWA**（`@vite-pwa/vitepress` 自动预缓存）
- **Capacitor Android**（内嵌静态构建产物，离线运行）

## 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 本地开发预览
npm run build      # 构建静态站（docs/.vitepress/dist）
npm run preview    # 预览构建产物
npm run test       # 运行单元测试（vitest）
npm run check      # 校验文章结构、字数与题库完整性
npm run cap:sync   # 构建并同步到 android/
```

如需部署到子路径（如 Gitee Pages），构建前设置 `BASE` 环境变量：

```powershell
$env:BASE="/fun-soul/"; npm run build
```

Android 打包与 Release 签名步骤详见 `docs/about/release.md`。
