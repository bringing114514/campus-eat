<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('[campus-eat] launch')
})
onShow(() => {
  console.log('[campus-eat] show')
})
</script>

<style>
/* ============================================================
   设计 token —— 全套页面共用，禁止组件内重复硬编码色值
   ============================================================ */
page {
  --c-bg: #fff8f3;
  --c-surface: #ffffff;
  --c-ink: #211b16;
  --c-ink-2: #6b6259;
  --c-ink-3: #a79e95;
  --c-primary: #ff6b35;
  --c-primary-soft: #ffede4;
  --c-accent: #2d6a4f;
  --c-accent-soft: #e6f2ec;
  --c-line: #f2e8e0;
  --c-warn: #d94f4f;
  --r-sm: 16rpx;
  --r-md: 28rpx;
  --r-lg: 40rpx;
  --shadow-1: 0 8rpx 24rpx rgba(80, 40, 15, 0.06);
  --shadow-2: 0 16rpx 48rpx rgba(80, 40, 15, 0.1);

  background-color: var(--c-bg);
  color: var(--c-ink);
  font-size: 28rpx;
  line-height: 1.6;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
}

view,
text,
scroll-view,
button {
  box-sizing: border-box;
}

/* ---------------- 排版 ---------------- */
.u-title-xl {
  font-size: 52rpx;
  font-weight: 700;
  letter-spacing: -1rpx;
  line-height: 1.25;
}
.u-title {
  font-size: 36rpx;
  font-weight: 650;
  letter-spacing: -0.4rpx;
}
.u-sub {
  font-size: 26rpx;
  color: var(--c-ink-2);
}
.u-cap {
  font-size: 22rpx;
  color: var(--c-ink-3);
}

/* ---------------- 容器 ---------------- */
.u-page {
  min-height: 100vh;
  padding: 0 32rpx 48rpx;
}
.u-card {
  background: var(--c-surface);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-1);
}
.u-row {
  display: flex;
  align-items: center;
}
.u-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.u-gap {
  flex: 1;
}

/* ---------------- 按钮 ---------------- */
.u-btn {
  height: 96rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
  border: none;
}
.u-btn--primary {
  background: var(--c-primary);
  color: #fff;
  box-shadow: 0 12rpx 32rpx rgba(255, 107, 53, 0.28);
}
.u-btn--ghost {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.u-btn--plain {
  background: transparent;
  color: var(--c-ink-2);
  border: 2rpx solid var(--c-line);
}
.u-btn[disabled] {
  opacity: 0.45;
}

/* ---------------- 标签 ---------------- */
.u-tag {
  display: inline-flex;
  align-items: center;
  height: 40rpx;
  padding: 0 16rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.u-tag--accent {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.u-tag--line {
  background: transparent;
  color: var(--c-ink-2);
  border: 1rpx solid var(--c-line);
}

/* ---------------- 表单 ---------------- */
.u-input {
  height: 96rpx;
  padding: 0 28rpx;
  border-radius: var(--r-sm);
  background: #fbf6f1;
  font-size: 28rpx;
  color: var(--c-ink);
}
.u-input--error {
  background: #fdf0f0;
  border: 2rpx solid #f3c9c9;
}

/* ---------------- 分隔 ---------------- */
.u-divider {
  height: 1rpx;
  background: var(--c-line);
}
</style>
