// TRADE_doc 回归测试配置
// 运行：npx playwright test        单文件：npx playwright test tests/smoke.spec.js
// 需要本地静态服务；webServer 会自动起静态服务器（端口 8123，避免和手工调试的 8000 冲突）
// Windows 上是 python，Linux/CI 上是 python3；需要时用 PYTHON 环境变量覆盖。
const { defineConfig, devices } = require('@playwright/test');

const PORT = 8123;
const PY = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1440, height: 960 },
    // 全站默认中文：合计/表单文案随 lang 变化，测试断言按中文写
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    acceptDownloads: true,
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `${PY} -m http.server ${PORT} --bind 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
