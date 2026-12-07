<template>
	<view class="card u-tap" @tap="onTap">
		<!-- 封面：整卡宽度实拍图，店名与价格压在图上 -->
		<view class="cover">
			<image class="cover-img" :src="cover" mode="aspectFill" lazy-load />
			<view class="cover-mask"></view>

			<view v-if="item.hot" class="flag">同学常点</view>

			<view class="cover-text">
				<text class="name">{{ item.name }}</text>
				<view class="meta-row">
					<text class="price">¥{{ item.price }}</text>
					<text class="sep">·</text>
					<text class="meta">{{ distanceText }}</text>
					<text class="sep">·</text>
					<text class="meta">{{ item.place }}</text>
				</view>
			</view>
		</view>

		<!-- 卡下方：评分、拥堵状态、标签 -->
		<view class="foot">
			<view class="foot-left">
				<rate-star :value="item.rating" :size="22" readonly />
				<text class="rating">{{ Number(item.rating || 0).toFixed(1) }}</text>
				<text class="dot">·</text>
				<view class="crowd">
					<view class="u-dot" :style="{ background: crowd.color }"></view>
					<text class="crowd-text">{{ crowd.short }}</text>
				</view>
			</view>
			<view class="tags">
				<text v-for="t in shownTags" :key="t" class="tag">{{ t }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue'
import RateStar from '../rate-star/rate-star.vue'
import { formatDistance } from '../../utils/format.js'
import { foodCover } from '../../utils/cover.js'
import { getCrowd } from '../../utils/crowd.js'

const props = defineProps({
	item: { type: Object, required: true },
	size: { type: String, default: 'normal' },
	showMeal: { type: Boolean, default: false }
})

const emit = defineEmits(['tap'])

const cover = computed(() => foodCover(props.item))
const distanceText = computed(() => formatDistance(props.item.distance))
const crowd = computed(() => getCrowd(props.item))
const shownTags = computed(() => (props.item.tags || []).slice(0, 2))

function onTap() {
	emit('tap', props.item)
}
</script>

<style scoped>
.card {
	background: #fff;
	border-radius: 32rpx;
	overflow: hidden;
	margin-bottom: 32rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.06);
}

/* ---------- 封面 ---------- */
.cover {
	position: relative;
	width: 100%;
	height: 360rpx;
	background: #efeae4;
}
.cover-img {
	width: 100%;
	height: 360rpx;
	display: block;
}
.cover-mask {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 200rpx;
	background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.12) 40%, rgba(0, 0, 0, 0.72) 100%);
}
.flag {
	position: absolute;
	top: 20rpx;
	left: 20rpx;
	height: 40rpx;
	line-height: 40rpx;
	padding: 0 16rpx;
	border-radius: 20rpx;
	background: rgba(255, 255, 255, 0.94);
	color: #c2410c;
	font-size: 20rpx;
	font-weight: 600;
}
.cover-text {
	position: absolute;
	left: 28rpx;
	right: 28rpx;
	bottom: 24rpx;
}
.name {
	display: block;
	font-size: 36rpx;
	font-weight: 700;
	color: #fff;
	letter-spacing: -0.4rpx;
	text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.35);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.meta-row {
	display: flex;
	align-items: center;
	margin-top: 8rpx;
}
.price {
	font-size: 34rpx;
	font-weight: 700;
	color: #fff;
	text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.35);
}
.sep {
	color: rgba(255, 255, 255, 0.6);
	margin: 0 10rpx;
	font-size: 20rpx;
}
.meta {
	font-size: 22rpx;
	color: rgba(255, 255, 255, 0.9);
	text-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.3);
}

/* ---------- 卡下方 ---------- */
.foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 22rpx 28rpx;
}
.foot-left {
	display: flex;
	align-items: center;
}
.rating {
	font-size: 22rpx;
	color: #b45309;
	font-weight: 600;
	margin-left: 6rpx;
}
.dot {
	color: #d6cfc8;
	margin: 0 10rpx;
	font-size: 20rpx;
}
.crowd {
	display: flex;
	align-items: center;
}
.crowd-text {
	font-size: 21rpx;
	color: #78716c;
}
.tags {
	display: flex;
	flex-shrink: 0;
}
.tag {
	height: 36rpx;
	line-height: 36rpx;
	padding: 0 14rpx;
	border-radius: 18rpx;
	background: #faf7f3;
	color: #78716c;
	font-size: 20rpx;
	margin-left: 10rpx;
}
</style>
