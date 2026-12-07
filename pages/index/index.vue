<template>
	<view class="page">
		<view :style="{ height: statusBarHeight + 'px' }"></view>

		<view class="header">
			<text class="brand">今天吃啥</text>
			<text class="brand-sub">{{ total }} 家在附近</text>
		</view>

		<!-- 摇一摇：空表加权随机 -->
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
				<text class="shake-hint">让运气替你决定</text>
			</block>
		</view>

		<!-- 填表入口 -->
		<view class="entry u-tap" @tap="goDecision">
			<view class="entry-left">
				<text class="entry-title">不想摇？说说你想吃啥</text>
				<text class="entry-sub">预算 · 辣度 · 距离 · 几个人</text>
			</view>
			<text class="entry-arrow">›</text>
		</view>

		<!-- 摇出的结果 -->
		<view v-if="result && !rolling" class="result">
			<view class="result-head">
				<text class="result-label">就它了</text>
				<text class="result-more" @tap="handleShake">再摇一次</text>
			</view>
			<food-card :item="result" @tap="goDetail(result)" />
			<view class="reason-box">
				<text class="reason-label">为什么是它</text>
				<text class="reason-text">{{ reason }}</text>
			</view>
		</view>

		<!-- 列表 -->
		<view class="section-head">
			<text class="u-title">同学常点</text>
			<text class="section-more" @tap="goCategory">全部 {{ total }} 家 ›</text>
		</view>

		<food-card v-for="it in recommendList" :key="it._id" :item="it" @tap="goDetail(it)" />
	</view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import FoodCard from '../../components/food-card/food-card.vue'
import { useFoodList } from '../../composables/useFoods.js'
import { emptyCondition, decide, weightedPick, reasonOf } from '../../composables/useDecision.js'

const statusBarHeight = ref(20)
const result = ref(null)
const reason = ref('')
const rolling = ref(false)
const rollText = ref('')

const { list: allFoods, loadAll } = useFoodList()

const total = computed(() => allFoods.value.length)
const recommendList = computed(() =>
	[...allFoods.value].sort((a, b) => b.hot - a.hot || b.rating - a.rating).slice(0, 4)
)

/** 空表：所有维度"都行"，算法走默认权重 */
const cond = emptyCondition()

let rollTimer = null

/**
 * 摇一摇：先把候选池跑一遍打分，再加权随机取一家
 * 不是取最高分，好店概率更高但保留惊喜
 */
function triggerShake() {
	if (rolling.value) return
	const d = decide(allFoods.value, cond)
	if (!d.top.length) {
		uni.showToast({ title: '暂时没有候选', icon: 'none' })
		return
	}
	const final = weightedPick(d.top)
	rolling.value = true
	result.value = null

	uni.vibrateShort({ type: 'medium' })

	let n = 0
	rollTimer = setInterval(() => {
		const pool = d.top.map((x) => x.shop)
		rollText.value = pool[Math.floor(Math.random() * pool.length)].name
		n++
		if (n >= 10) {
			clearInterval(rollTimer)
			rollTimer = null
			rolling.value = false
			rollText.value = ''
			result.value = final
			reason.value = reasonOf(final, cond)
			uni.vibrateShort({ type: 'light' })
		}
	}, 75)
}

function handleShake() {
	triggerShake()
}

function goDecision() {
	uni.navigateTo({ url: '/pages/decision/decision' })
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

/* ---------- 摇一摇 ---------- */
.shake-zone {
	margin-top: 72rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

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
@keyframes rollspin {
	from {
		transform: rotate(0deg) scale(0.96);
	}
	to {
		transform: rotate(360deg) scale(0.96);
	}
}

.shake-btn {
	width: 216rpx;
	height: 216rpx;
	border-radius: 108rpx;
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
	font-size: 88rpx;
	line-height: 1;
}

.shake-title {
	margin-top: 24rpx;
	font-size: 32rpx;
	font-weight: 700;
	color: #1c1917;
}
.shake-hint {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a8a29e;
}
.roll-text {
	margin-top: 24rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #e8552d;
}

/* ---------- 填表入口 ---------- */
.entry {
	margin-top: 44rpx;
	background: #fff;
	border-radius: 28rpx;
	padding: 28rpx 30rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.entry-left {
	flex: 1;
}
.entry-title {
	display: block;
	font-size: 28rpx;
	font-weight: 600;
	color: #1c1917;
}
.entry-sub {
	display: block;
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a8a29e;
}
.entry-arrow {
	font-size: 34rpx;
	color: #c9c2bb;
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
.result-more {
	font-size: 22rpx;
	color: #a8a29e;
}
.reason-box {
	margin-top: 4rpx;
	background: #fff;
	border-radius: 20rpx;
	padding: 22rpx 26rpx;
	box-shadow: 0 4rpx 16rpx rgba(28, 25, 23, 0.05);
}
.reason-label {
	display: block;
	font-size: 20rpx;
	color: #a8a29e;
}
.reason-text {
	display: block;
	margin-top: 8rpx;
	font-size: 26rpx;
	color: #1c1917;
	line-height: 1.6;
}

/* ---------- 列表 ---------- */
.section-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 52rpx 0 24rpx;
}
.section-more {
	font-size: 24rpx;
	color: #a8a29e;
}
</style>
