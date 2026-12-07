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
   设计 token —— 「食堂点菜单」
   一个强调色、大量留白、让图片说话
   ============================================================ */
page {
  --c-bg: #f7f6f3;
  --c-surface: #ffffff;
  --c-ink: #1c1917;
  --c-ink-2: #78716c;
  --c-ink-3: #a8a29e;
  --c-primary: #e8552d;
  --c-primary-soft: #fdebe3;
  --c-accent: #2d6a4f;
  --c-accent-soft: #e8f1ec;
  --c-line: #efeae4;
  --c-warn: #c53030;
  --r-sm: 16rpx;
  --r-md: 32rpx;
  --r-lg: 40rpx;
  --shadow-1: 0 4rpx 20rpx rgba(28, 25, 23, 0.06);
  --shadow-2: 0 12rpx 40rpx rgba(28, 25, 23, 0.1);

  background-color: var(--c-bg);
  color: var(--c-ink);
  font-size: 28rpx;
  line-height: 1.6;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
}

view,
text,
scroll-view,
button,
image {
  box-sizing: border-box;
}

/* ---------------- 排版 ---------------- */
.u-title-xl {
  font-size: 56rpx;
  font-weight: 700;
  letter-spacing: -1.5rpx;
  line-height: 1.2;
}
.u-title {
  font-size: 34rpx;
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
  padding: 0 32rpx 64rpx;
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
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.u-btn--primary {
  background: var(--c-primary);
  color: #fff;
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
/* 统一点击态：轻微内缩，给手感 */
.u-btn:active,
.u-tap:active {
  transform: scale(0.98);
  opacity: 0.92;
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
  font-size: 21rpx;
  background: #faf7f3;
  color: var(--c-ink-2);
}
.u-tag--accent {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}

/* ---------------- 状态圆点 ---------------- */
.u-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 5rpx;
  margin-right: 8rpx;
}

/* ---------------- 表单 ---------------- */
.u-input {
  height: 96rpx;
  padding: 0 28rpx;
  border-radius: var(--r-sm);
  background: #faf8f5;
  font-size: 28rpx;
  color: var(--c-ink);
  border: 2rpx solid transparent;
  transition: border-color 0.2s ease;
}
.u-input--error {
  background: #fdf5f5;
  border-color: #f0cfcf;
}

.u-divider {
  height: 1rpx;
  background: var(--c-line);
}
</style>
