<template>
	<view class="page">
		<view :style="{ height: statusBarHeight + 'px' }"></view>
		<view class="head">
			<text class="title">附近</text>
			<text class="sub">{{ locationText }}</text>
		</view>

		<view class="map-box">
			<map
				class="map"
				:latitude="center.latitude"
				:longitude="center.longitude"
				:markers="markers"
				:scale="15"
				show-location
				@markertap="onMarkerTap"
			></map>
		</view>

		<view class="tools">
			<view class="tool" @tap="locate">
				<text class="tool-emoji">📍</text>
				<text class="tool-text">重新定位</text>
			</view>
			<view class="tool" @tap="openNav">
				<text class="tool-emoji">🧭</text>
				<text class="tool-text">导航到最近</text>
			</view>
			<view class="tool" @tap="callNearest">
				<text class="tool-emoji">📞</text>
				<text class="tool-text">打电话</text>
			</view>
		</view>

		<view class="list-head">
			<text class="u-title">按距离排</text>
			<text class="u-cap">{{ nearest.length }} 家</text>
		</view>
		<food-card v-for="it in nearest" :key="it._id" :item="it" @tap="goDetail(it)" />
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoodCard from '../../components/food-card/food-card.vue'
import { FOODS } from '../../common/foods.js'
import { openInMap } from '../../utils/nav.js'

const statusBarHeight = ref(20)
const center = ref({ latitude: 30.72, longitude: 103.96 })
const locationText = ref('正在定位…')
const located = ref(false)

const nearest = computed(() => [...FOODS].sort((a, b) => a.distance - b.distance).slice(0, 10))

const markers = computed(() =>
	nearest.value.map((it, i) => ({
		id: i,
		latitude: it.location.latitude,
		longitude: it.location.longitude,
		title: it.name,
		width: 28,
		height: 28
	}))
)

function locate() {
	uni.getLocation({
		type: 'gcj02',
		success: (res) => {
			center.value = { latitude: res.latitude, longitude: res.longitude }
			locationText.value = '已定位到当前位置'
			located.value = true
		},
		fail: (err) => {
			locationText.value = '未授权定位，显示校园中心点'
			uni.showModal({
				title: '定位权限',
				content: '需要位置权限才能显示你附近的店，去设置里打开？',
				confirmText: '去设置',
				success: (r) => {
					if (r.confirm) uni.openSetting()
				}
			})
			console.log('[nearby] getLocation fail', err)
		}
	})
}

function onMarkerTap(e) {
	const idx = e.detail.markerId
	const item = nearest.value[idx]
	if (item) goDetail(item)
}

function openNav() {
	const first = nearest.value[0]
	if (!first) return
	openInMap({
		latitude: first.location.latitude,
		longitude: first.location.longitude,
		name: first.name,
		address: first.place
	})
}

function callNearest() {
	uni.makePhoneCall({ phoneNumber: '02888888888' })
}

function goDetail(item) {
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}

onMounted(() => {
	try {
		statusBarHeight.value = uni.getSystemInfoSync().statusBarHeight || 20
	} catch (e) {}
	locate()
})
</script>

<style scoped>
.page {
	min-height: 100vh;
	padding: 0 32rpx 60rpx;
}
.head {
	padding: 24rpx 0 20rpx;
}
.title {
	display: block;
	font-size: 52rpx;
	font-weight: 700;
	letter-spacing: -1.5rpx;
}
.sub {
	display: block;
	margin-top: 6rpx;
	font-size: 24rpx;
	color: #a8a29e;
}
.map-box {
	height: 420rpx;
	border-radius: 28rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 24rpx rgba(80, 40, 15, 0.08);
}
.map {
	width: 100%;
	height: 420rpx;
}
.tools {
	display: flex;
	margin-top: 24rpx;
}
.tool {
	flex: 1;
	background: #fff;
	border-radius: 20rpx;
	padding: 20rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-right: 16rpx;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.tool:last-child {
	margin-right: 0;
}
.tool-emoji {
	font-size: 34rpx;
}
.tool-text {
	margin-top: 8rpx;
	font-size: 20rpx;
	color: #78716c;
}
.list-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 36rpx 0 20rpx;
}
</style>
