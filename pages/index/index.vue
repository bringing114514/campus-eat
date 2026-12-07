<template>
	<view class="page">
		<view :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 品牌 -->
		<view class="header">
			<text class="brand">今天吃啥</text>
			<text class="brand-sub">成都学院 · 周边 {{ total }} 家</text>
		</view>

		<!-- 时间 · 时段 + 天气 -->
		<view class="context-row">
			<view class="context" @tap="choosePeriod">
				<text class="context-clock">{{ clock }}</text>
				<text class="context-sep">·</text>
				<text class="context-label">{{ periodLabel }}</text>
				<text class="context-switch">切换</text>
			</view>
			<view class="weather">
				<text class="weather-emoji">{{ weather.emoji }}</text>
				<view class="weather-meta">
					<text class="weather-text">{{ weather.text }}</text>
					<text v-if="weather.temp !== null" class="weather-temp">{{ Math.round(weather.temp) }}°C</text>
				</view>
			</view>
		</view>
		<text class="hint">{{ periodHint }}</text>

		<!-- 摇一摇 -->
		<view class="shake-zone">
			<view class="shake-btn" :class="{ 'shake-btn--rolling': rolling }" @tap="handleShake">
				<text class="shake-emoji">🎲</text>
			</view>

			<block v-if="rolling">
				<text class="roll-text">{{ rollText }}</text>
				<text class="shake-hint">正在替你翻菜单…</text>
			</block>
			<block v-else>
				<text class="shake-title">摇一摇</text>
				<text class="shake-hint">{{ supported ? '摇手机，或者点上面也行' : '当前端不支持摇一摇，点上面也行' }}</text>
			</block>
		</view>

		<!-- 摇到的结果 -->
		<view v-if="result && !rolling" class="result">
			<view class="result-head">
				<text class="result-label">就它了</text>
				<text class="result-close" @tap="result = null">收起</text>
			</view>
			<food-card :item="result" @tap="goDetail(result)" />
			<view class="result-actions">
				<view class="u-btn u-btn--ghost result-btn" @tap="handleShake">再摇一次</view>
				<view class="u-btn u-btn--primary result-btn" @tap="goDetail(result)">看看这家</view>
			</view>
		</view>

		<!-- 推荐列表 -->
		<view class="section-head">
			<text class="u-title">{{ periodLabel }} · 同学常点</text>
			<text class="section-more" @tap="goCategory">全部 {{ periodPool.length }} 家 ›</text>
		</view>

		<food-card v-for="it in recommendList" :key="it._id" :item="it" @tap="goDetail(it)" />

		<empty-state
			v-if="!recommendList.length"
			emoji="🌙"
			title="这个点儿没得选了"
			desc="换个时段看看，或者去分类页逛逛"
			action-text="去分类页"
			@action="goCategory"
		/>
	</view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import FoodCard from '../../components/food-card/food-card.vue'
import EmptyState from '../../components/empty-state/empty-state.vue'
import { useContext } from '../../composables/useContext.js'
import { useShake } from '../../composables/useShake.js'
import { useFoodList } from '../../composables/useFoods.js'
import { MEALS } from '../../common/foods.js'
import { pickRandom } from '../../utils/format.js'

const statusBarHeight = ref(20)
const result = ref(null)
const manualPeriod = ref('')
const rolling = ref(false)
const rollText = ref('')

const { clock, period, periodLabel, periodHint, weather, loadWeather } = useContext()
const { list: allFoods, loadAll } = useFoodList()

const total = computed(() => allFoods.value.length)
const effectivePeriod = computed(() => manualPeriod.value || period.value)

/** 当前时段的候选池：按距离从近到远 */
const periodPool = computed(() =>
	allFoods.value
		.filter((it) => (it.meals || []).includes(effectivePeriod.value))
		.sort((a, b) => a.distance - b.distance)
)

/** 首页推荐：热门优先，其次评分 */
const recommendList = computed(() =>
	[...periodPool.value].sort((a, b) => b.hot - a.hot || b.rating - a.rating).slice(0, 4)
)

const { supported, shaking } = useShake(() => triggerShake())

let rollTimer = null

/**
 * 摇一摇：800ms 老虎机式滚动后定格
 * 用 75ms 间隔共 10 次文本切换（不是逐帧 setData，小程序扛得住）
 */
function triggerShake() {
	if (rolling.value) return
	const pool = periodPool.value
	if (!pool.length) {
		uni.showToast({ title: '这个时段没有候选', icon: 'none' })
		return
	}
	const final = pickRandom(pool, result.value && result.value._id)
	rolling.value = true
	result.value = null
	uni.vibrateShort({ type: 'medium' })

	let n = 0
	rollTimer = setInterval(() => {
		rollText.value = pool[Math.floor(Math.random() * pool.length)].name
		n++
		if (n >= 10) {
			clearInterval(rollTimer)
			rollTimer = null
			rolling.value = false
			rollText.value = ''
			result.value = final
			uni.vibrateShort({ type: 'light' })
		}
	}, 75)
}

function handleShake() {
	triggerShake()
}

function choosePeriod() {
	const keys = Object.keys(MEALS)
	uni.showActionSheet({
		itemList: keys.map((k) => `${MEALS[k].label}  ${MEALS[k].range}`),
		success: (res) => {
			manualPeriod.value = keys[res.tapIndex]
			result.value = null
		}
	})
}

function goDetail(item) {
	if (!item) return
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}

function goCategory() {
	uni.switchTab({ url: '/pages/category/category' })
}

onMounted(() => {
	try {
		statusBarHeight.value = uni.getSystemInfoSync().statusBarHeight || 20
	} catch (e) {
		statusBarHeight.value = 20
	}
	loadWeather()
	loadAll()
})

onUnmounted(() => {
	if (rollTimer) clearInterval(rollTimer)
})

onShow(() => {
	result.value = null
})
</script>

<style scoped>
.page {
	min-height: 100vh;
	padding: 0 32rpx 64rpx;
	background: #f7f6f3;
}

/* ---------- 头部 ---------- */
.header {
	padding-top: 72rpx;
}
.brand {
	display: block;
	font-size: 56rpx;
	font-weight: 700;
	letter-spacing: -2rpx;
	color: #1c1917;
}
.brand-sub {
	display: block;
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #a8a29e;
}

/* ---------- 场景 ---------- */
.context-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 40rpx;
}
.context {
	display: flex;
	align-items: center;
}
.context-clock {
	font-size: 40rpx;
	font-weight: 700;
	color: #1c1917;
	letter-spacing: -1rpx;
	font-variant-numeric: tabular-nums;
}
.context-sep {
	margin: 0 12rpx;
	color: #d6cfc8;
	font-size: 26rpx;
}
.context-label {
	font-size: 28rpx;
	font-weight: 600;
	color: #e8552d;
}
.context-switch {
	margin-left: 16rpx;
	font-size: 20rpx;
	color: #a8a29e;
	border: 1rpx solid #e7e1da;
	border-radius: 16rpx;
	padding: 3rpx 14rpx;
}
.weather {
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 30rpx;
	padding: 10rpx 22rpx;
	box-shadow: 0 4rpx 16rpx rgba(28, 25, 23, 0.05);
}
.weather-emoji {
	font-size: 32rpx;
	margin-right: 10rpx;
}
.weather-meta {
	display: flex;
	flex-direction: column;
}
.weather-text {
	font-size: 21rpx;
	color: #78716c;
	line-height: 1.25;
}
.weather-temp {
	font-size: 21rpx;
	color: #1c1917;
	font-weight: 600;
	line-height: 1.25;
}
.hint {
	display: block;
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #a8a29e;
}

/* ---------- 摇一摇 ---------- */
.shake-zone {
	margin-top: 48rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	min-height: 300rpx;
}

/* 常态：极缓慢呼吸，暗示可以点 */
@keyframes breathe {
	0%,
	100% {
		transform: scale(1);
		box-shadow: 0 18rpx 40rpx rgba(232, 85, 45, 0.22);
	}
	50% {
		transform: scale(1.035);
		box-shadow: 0 24rpx 52rpx rgba(232, 85, 45, 0.3);
	}
}
/* 滚动中：快速旋转 */
@keyframes rollspin {
	from {
		transform: rotate(0deg) scale(0.96);
	}
	to {
		transform: rotate(360deg) scale(0.96);
	}
}

.shake-btn {
	width: 196rpx;
	height: 196rpx;
	border-radius: 98rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(160deg, #f0733f, #e8552d 60%, #d14420);
	animation: breathe 3.2s ease-in-out infinite;
}
.shake-btn--rolling {
	animation: rollspin 0.45s linear infinite;
}
.shake-emoji {
	font-size: 78rpx;
	line-height: 1;
}

.shake-title {
	margin-top: 22rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #1c1917;
}
.shake-hint {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a8a29e;
}
.roll-text {
	margin-top: 22rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #e8552d;
	letter-spacing: -0.4rpx;
}

/* ---------- 结果 ---------- */
.result {
	margin-top: 40rpx;
}
.result-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 16rpx;
}
.result-label {
	font-size: 26rpx;
	font-weight: 700;
	color: #e8552d;
}
.result-close {
	font-size: 22rpx;
	color: #a8a29e;
}
.result-actions {
	display: flex;
	margin-top: 4rpx;
}
.result-btn {
	flex: 1;
	height: 88rpx;
	margin-right: 20rpx;
}
.result-btn:last-child {
	margin-right: 0;
}

/* ---------- 列表 ---------- */
.section-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 48rpx 0 24rpx;
}
.section-more {
	font-size: 24rpx;
	color: #a8a29e;
}
</style>
