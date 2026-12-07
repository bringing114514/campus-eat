<template>
	<view class="page">
		<view class="top">
			<view class="top-left">
				<text class="title">说说你想吃啥</text>
				<text class="sub">填完可以摇一摇，也可以直接看全部</text>
			</view>
			<view class="save-btn" @tap="onSave">
				<text class="save-text">存</text>
			</view>
		</view>

		<!-- 已存饭单 -->
		<scroll-view v-if="presets.length" class="presets" scroll-x>
			<view
				v-for="p in presets"
				:key="p.id"
				class="preset"
				:class="{ 'preset--on': activePreset === p.id }"
				@tap="usePreset(p)"
			>
				<view class="preset-body">
					<text class="preset-name">{{ p.name }}</text>
					<text class="preset-sum">{{ summary(p.cond) }}</text>
				</view>
				<text class="preset-del" @tap.stop="removePreset(p)">×</text>
			</view>
			<view class="preset preset--new" @tap="resetCond">
				<text class="preset-new-text">+ 新建</text>
			</view>
		</scroll-view>

		<!-- 条件表 -->
		<view class="sheet">
			<chip-group label="几个人" :options="PEOPLE_OPTIONS" v-model="cond.people" @change="onCondChange" />
			<chip-group label="预算" :options="BUDGET_OPTIONS" v-model="cond.budget" @change="onCondChange" />
			<chip-group label="辣度" :options="SPICY_OPTIONS" v-model="cond.spicy" @change="onCondChange" />
			<chip-group label="想吃" :options="CAT_OPTIONS" v-model="cond.cat" @change="onCondChange" />
			<chip-group label="走多远" :options="DIST_OPTIONS" v-model="cond.dist" @change="onCondChange" />

			<view class="check-row" @tap="toggleQueue">
				<view class="checkbox" :class="{ 'checkbox--on': cond.noQueue }">
					<text v-if="cond.noQueue" class="tick">✓</text>
				</view>
				<text class="check-text">不想排队</text>
				<text v-if="relaxed" class="check-warn">没有完全不排队的，已放宽</text>
			</view>
		</view>

		<!-- 底部操作条 -->
		<view class="bar">
			<view class="bar-info">
				<text class="count-label">当前符合</text>
				<text class="count-num">{{ count }}</text>
				<text class="count-label">家</text>
			</view>
			<view v-if="!confirmed" class="bar-actions">
				<view class="btn-main" :class="{ 'btn-main--off': count === 0 }" @tap="onConfirm">确认条件</view>
			</view>
			<view v-else class="bar-actions">
				<view class="btn-ghost" @tap="onShake">摇一摇</view>
				<view class="btn-main" @tap="onShowList">看这 {{ count }} 家</view>
			</view>
		</view>

		<!-- 空结果提示 -->
		<view v-if="count === 0" class="empty-tip">
			<text class="empty-title">这个组合一家都没有</text>
			<text class="empty-desc">{{ relaxHint }}</text>
			<view class="empty-btn" @tap="relaxOne">帮我放宽一个条件</view>
		</view>

		<!-- 摇出的结果 -->
		<view v-if="picked" class="result">
			<view class="result-head">
				<text class="result-label">就它了</text>
				<text class="result-more" @tap="onShake">再摇一次</text>
			</view>
			<food-card :item="picked" @tap="goDetail(picked)" />
			<view class="reason-box">
				<text class="reason-label">为什么是它</text>
				<text class="reason-text">{{ reason }}</text>
			</view>
		</view>

		<!-- 列表 -->
		<view v-if="showList" class="list">
			<view class="list-head">
				<text class="u-title">符合条件 · 按匹配度排</text>
				<text class="list-toggle" @tap="showList = false">收起</text>
			</view>
			<food-card v-for="s in topShops" :key="s.shop._id" :item="s.shop" @tap="goDetail(s.shop)" />
		</view>

		<view class="bottom-gap"></view>
	</view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import ChipGroup from '../../components/chip-group/chip-group.vue'
import FoodCard from '../../components/food-card/food-card.vue'
import { useFoodList } from '../../composables/useFoods.js'
import {
	emptyCondition,
	decide,
	weightedPick,
	reasonOf,
	BUDGET_OPTIONS,
	PEOPLE_OPTIONS,
	SPICY_OPTIONS,
	CAT_OPTIONS,
	DIST_OPTIONS
} from '../../composables/useDecision.js'
import { usePresets } from '../../composables/usePresets.js'
import { getCrowd } from '../../utils/crowd.js'

const PENDING_KEY = 'campus_eat_pending_cond'

const { list: allFoods, loadAll } = useFoodList()
const { presets, save, remove, syncFromStorage, summary } = usePresets()

const cond = reactive(emptyCondition())
const confirmed = ref(false)
const picked = ref(null)
const showList = ref(false)
const activePreset = ref('')

const count = computed(() => decide(allFoods.value, cond).matched.length)

/** 勾了「不想排队」但没有完全不排队的店时，给个如实提示 */
const relaxed = computed(() => {
	if (!cond.noQueue) return false
	const matched = decide(allFoods.value, cond).matched
	return matched.length > 0 && matched.some((s) => getCrowd(s).level > 0)
})

const topShops = computed(() => decide(allFoods.value, cond).top.slice(0, 12))

const reason = computed(() => (picked.value ? reasonOf(picked.value, cond) : ''))

const relaxHint = computed(() => {
	if (cond.budget !== 'any') return '把预算放宽一档试试，或者去掉「不想排队」'
	if (cond.dist !== 'any') return '把距离放宽一档试试'
	if (cond.spicy !== 'any') return '把辣度改成「都行」试试'
	return '试试少填几个条件'
})

function onCondChange() {
	confirmed.value = false
	picked.value = null
	showList.value = false
	activePreset.value = ''
}

function toggleQueue() {
	cond.noQueue = !cond.noQueue
	onCondChange()
}

function onConfirm() {
	if (count.value === 0) {
		uni.showToast({ title: '这个组合没有结果', icon: 'none' })
		return
	}
	confirmed.value = true
	uni.vibrateShort && uni.vibrateShort({ type: 'light' })
}

function onShake() {
	const d = decide(allFoods.value, cond)
	if (!d.top.length) return
	picked.value = weightedPick(d.top)
	showList.value = false
	uni.vibrateShort({ type: 'medium' })
	// 结果在表单下方，滚过去让用户看到
	setTimeout(() => {
		uni.pageScrollTo({ selector: '.result', duration: 260 })
	}, 120)
}

function onShowList() {
	showList.value = true
	picked.value = null
	setTimeout(() => {
		uni.pageScrollTo({ selector: '.list', duration: 260 })
	}, 120)
}

function goDetail(item) {
	if (!item) return
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}

function onSave() {
	uni.showModal({
		title: '存成一张饭单',
		editable: true,
		placeholderText: '比如：工作日中午',
		success: (r) => {
			if (!r.confirm) return
			const item = save(r.content, cond)
			activePreset.value = item.id
			uni.showToast({ title: '已保存', icon: 'success' })
		}
	})
}

function usePreset(p) {
	Object.keys(emptyCondition()).forEach((k) => {
		cond[k] = p.cond[k] !== undefined ? p.cond[k] : emptyCondition()[k]
	})
	activePreset.value = p.id
	onCondChange()
	activePreset.value = p.id
}

function removePreset(p) {
	uni.showModal({
		title: '删除饭单',
		content: `删掉「${p.name}」？`,
		success: (r) => {
			if (r.confirm) {
				remove(p.id)
				if (activePreset.value === p.id) activePreset.value = ''
			}
		}
	})
}

function resetCond() {
	Object.assign(cond, emptyCondition())
	activePreset.value = ''
	onCondChange()
}

/** 零结果时自动放宽一个条件 */
function relaxOne() {
	if (cond.budget === 'b10') cond.budget = 'b20'
	else if (cond.budget === 'b20') cond.budget = 'b30'
	else if (cond.budget === 'b30') cond.budget = 'b99'
	else if (cond.budget === 'b99') cond.budget = 'any'
	else if (cond.noQueue) cond.noQueue = false
	else if (cond.dist !== 'any') cond.dist = 'any'
	else if (cond.spicy !== 'any') cond.spicy = 'any'
	else if (cond.cat !== 'any') cond.cat = 'any'
	onCondChange()
}

onLoad(() => {
	syncFromStorage()
	loadAll()
})

/** 从别处带条件进来时，先写进 Storage，页面显示时自动应用 */
function applyPending() {
	const pending = uni.getStorageSync(PENDING_KEY)
	if (!pending) return
	uni.removeStorageSync(PENDING_KEY)
	Object.keys(emptyCondition()).forEach((k) => {
		if (pending[k] !== undefined) cond[k] = pending[k]
	})
	confirmed.value = false
	picked.value = null
	showList.value = false
}

onShow(() => {
	syncFromStorage()
	applyPending()
})
</script>

<style scoped>
.page {
	min-height: 100vh;
	padding: 0 32rpx 240rpx;
	background: #f7f6f3;
}

/* ---------- 顶部 ---------- */
.top {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 28rpx 0 24rpx;
}
.title {
	display: block;
	font-size: 44rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	color: #1c1917;
}
.sub {
	display: block;
	margin-top: 8rpx;
	font-size: 23rpx;
	color: #a8a29e;
}
.save-btn {
	width: 72rpx;
	height: 72rpx;
	border-radius: 36rpx;
	background: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 16rpx rgba(28, 25, 23, 0.06);
}
.save-text {
	font-size: 28rpx;
	color: #e8552d;
	font-weight: 700;
}

/* ---------- 饭单 ---------- */
.presets {
	white-space: nowrap;
	margin-bottom: 24rpx;
}
.preset {
	display: inline-flex;
	align-items: center;
	background: #fff;
	border: 2rpx solid transparent;
	border-radius: 20rpx;
	padding: 16rpx 20rpx;
	margin-right: 16rpx;
	box-shadow: 0 4rpx 14rpx rgba(28, 25, 23, 0.05);
}
.preset--on {
	border-color: #e8552d;
	background: #fdebe3;
}
.preset-body {
	display: flex;
	flex-direction: column;
}
.preset-name {
	font-size: 25rpx;
	font-weight: 600;
	color: #1c1917;
}
.preset-sum {
	margin-top: 4rpx;
	font-size: 19rpx;
	color: #a8a29e;
}
.preset-del {
	margin-left: 16rpx;
	font-size: 26rpx;
	color: #c9c2bb;
}
.preset--new {
	border: 2rpx dashed #ded6ce;
	background: transparent;
	box-shadow: none;
}
.preset-new-text {
	font-size: 24rpx;
	color: #a8a29e;
}

/* ---------- 表 ---------- */
.sheet {
	background: #fff;
	border-radius: 32rpx;
	padding: 32rpx 28rpx 12rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.check-row {
	display: flex;
	align-items: center;
	padding: 8rpx 0 28rpx;
}
.checkbox {
	width: 36rpx;
	height: 36rpx;
	border-radius: 10rpx;
	border: 2rpx solid #ded6ce;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 16rpx;
}
.checkbox--on {
	background: #e8552d;
	border-color: #e8552d;
}
.tick {
	font-size: 22rpx;
	color: #fff;
	line-height: 1;
}
.check-text {
	font-size: 27rpx;
	color: #78716c;
}
.check-warn {
	margin-left: auto;
	font-size: 20rpx;
	color: #b45309;
}

/* ---------- 底部条 ---------- */
.bar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 100;
	padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom) / 2);
	background: rgba(255, 255, 255, 0.98);
	border-top: 1rpx solid #efeae4;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-shadow: 0 -4rpx 20rpx rgba(28, 25, 23, 0.06);
}
.count-label {
	font-size: 23rpx;
	color: #a8a29e;
}
.count-num {
	margin: 0 6rpx;
	font-size: 40rpx;
	font-weight: 700;
	color: #e8552d;
	font-variant-numeric: tabular-nums;
}
.bar-actions {
	display: flex;
	align-items: center;
}
.btn-main {
	height: 84rpx;
	padding: 0 44rpx;
	border-radius: 42rpx;
	background: #e8552d;
	color: #fff;
	font-size: 28rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
}
.btn-main--off {
	background: #d8d1ca;
}
.btn-ghost {
	height: 84rpx;
	padding: 0 36rpx;
	border-radius: 42rpx;
	background: #fdebe3;
	color: #c2410c;
	font-size: 28rpx;
	font-weight: 600;
	margin-right: 16rpx;
	display: flex;
	align-items: center;
}

/* ---------- 零结果 ---------- */
.empty-tip {
	margin-top: 40rpx;
	padding: 48rpx 32rpx;
	background: #fff;
	border-radius: 28rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.empty-title {
	font-size: 30rpx;
	font-weight: 650;
	color: #1c1917;
}
.empty-desc {
	margin-top: 12rpx;
	font-size: 23rpx;
	color: #a8a29e;
	text-align: center;
	line-height: 1.6;
}
.empty-btn {
	margin-top: 28rpx;
	height: 76rpx;
	padding: 0 40rpx;
	border-radius: 38rpx;
	background: #fdebe3;
	color: #c2410c;
	font-size: 25rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
}

/* ---------- 结果 ---------- */
.result {
	margin-top: 36rpx;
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
.list {
	margin-top: 36rpx;
}
.list-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: 20rpx;
}
.list-toggle {
	font-size: 22rpx;
	color: #a8a29e;
}
.bottom-gap {
	height: 40rpx;
}
</style>
