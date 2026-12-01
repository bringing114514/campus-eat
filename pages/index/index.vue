<template>
	<view class="page">
		<view :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部：品牌 -->
		<view class="header">
			<text class="brand">今天吃啥</text>
			<text class="brand-sub">成都学院 · 周边 {{ total }} 家</text>
		</view>

		<!-- 场景行：时间 · 时段 + 天气 -->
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
			<view class="shake-btn" :class="{ 'shake-btn--on': shaking }" @tap="handleShake">
				<text class="shake-emoji">🍽️</text>
			</view>
			<text class="shake-title">摇一摇</text>
			<text class="shake-hint">{{ supported ? '摇手机，让运气替你决定' : '当前端不支持摇一摇，点上面也行' }}</text>
		</view>

		<!-- 摇到的结果 -->
		<view v-if="result" class="result">
			<view class="result-head">
				<text class="result-label">就它了</text>
				<text class="result-close" @tap="result = null">收起</text>
			</view>
			<food-card :item="result" size="large" show-meal @tap="goDetail(result)" />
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
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import FoodCard from '../../components/food-card/food-card.vue'
import EmptyState from '../../components/empty-state/empty-state.vue'
import { useContext } from '../../composables/useContext.js'
import { useShake } from '../../composables/useShake.js'
import { MEALS } from '../../common/foods.js'
import { pickRandom } from '../../utils/format.js'
import { useFoodList } from '../../composables/useFoods.js'

const statusBarHeight = ref(20)
const result = ref(null)
const manualPeriod = ref('')

const { list: allFoods, source: dataSource, loadAll } = useFoodList()
const total = computed(() => allFoods.value.length)

const { clock, period, periodLabel, periodHint, weather, loadWeather } = useContext()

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

const { supported, shaking } = useShake(() => {
	triggerShake()
})

function triggerShake() {
	uni.vibrateShort({ type: 'medium' })
	result.value = pickRandom(periodPool.value, result.value && result.value._id)
	uni.showToast({ title: '摇到一家！', icon: 'none', duration: 900 })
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
		const info = uni.getSystemInfoSync()
		statusBarHeight.value = info.statusBarHeight || 20
	} catch (e) {
		statusBarHeight.value = 20
	}
	loadWeather()
	loadAll()
})

onShow(() => {
	result.value = null
})
</script>

<style scoped>
.page {
	min-height: 100vh;
	padding: 0 32rpx 60rpx;
	background: linear-gradient(180deg, #fff3e9 0%, #fff8f3 320rpx);
}

/* ---------- 头部 ---------- */
.header {
	padding-top: 76rpx;
}
.brand {
	display: block;
	font-size: 52rpx;
	font-weight: 700;
	letter-spacing: -1.5rpx;
	color: #211b16;
}
.brand-sub {
	display: block;
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #8c8177;
}
.context-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 40rpx;
}
.weather {
	display: flex;
	align-items: center;
	background: rgba(255, 255, 255, 0.78);
	border-radius: 32rpx;
	padding: 10rpx 22rpx;
	box-shadow: 0 6rpx 18rpx rgba(120, 70, 30, 0.06);
}
.weather-emoji {
	font-size: 34rpx;
	margin-right: 10rpx;
}
.weather-meta {
	display: flex;
	flex-direction: column;
}
.weather-text {
	font-size: 22rpx;
	color: #6b6259;
	line-height: 1.2;
}
.weather-temp {
	font-size: 22rpx;
	color: #211b16;
	font-weight: 600;
	line-height: 1.2;
}

/* ---------- 场景 ---------- */
.context {
	display: flex;
	align-items: center;
}
.context-clock {
	font-size: 40rpx;
	font-weight: 700;
	color: #211b16;
	letter-spacing: -1rpx;
	font-variant-numeric: tabular-nums;
}
.context-sep {
	margin: 0 12rpx;
	color: #c9bfb6;
	font-size: 28rpx;
}
.context-label {
	font-size: 28rpx;
	font-weight: 600;
	color: #ff6b35;
}
.context-switch {
	margin-left: 16rpx;
	font-size: 20rpx;
	color: #a79e95;
	border: 1rpx solid #ecdcd2;
	border-radius: 16rpx;
	padding: 2rpx 12rpx;
}
.hint {
	display: block;
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #8c8177;
}

/* ---------- 摇一摇 ---------- */
.shake-zone {
	margin-top: 44rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.shake-btn {
	width: 200rpx;
	height: 200rpx;
	border-radius: 100rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: radial-gradient(circle at 34% 30%, #ffb08a, #ff6b35 62%, #e8491c);
	box-shadow: 0 20rpx 44rpx rgba(255, 107, 53, 0.34), inset 0 -6rpx 18rpx rgba(0, 0, 0, 0.12);
	transition: transform 0.18s ease;
}
.shake-btn--on {
	transform: scale(0.92) rotate(-6deg);
}
.shake-emoji {
	font-size: 84rpx;
	line-height: 1;
}
.shake-title {
	margin-top: 20rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #211b16;
}
.shake-hint {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a79e95;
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
	color: #ff6b35;
}
.result-close {
	font-size: 22rpx;
	color: #a79e95;
}
.result-actions {
	display: flex;
	margin-top: 8rpx;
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
	color: #8c8177;
}
</style>
