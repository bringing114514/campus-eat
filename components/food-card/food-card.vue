<template>
	<view class="food-card" :class="{ 'food-card--lg': size === 'large' }" @tap="onTap">
		<view class="cover" :style="{ background: item.cover }">
			<text class="emoji">{{ item.emoji }}</text>
			<text v-if="item.hot" class="flag">同学常点</text>
			<text v-if="showMeal && mealLabel" class="meal">{{ mealLabel }}</text>
		</view>

		<view class="body">
			<view class="line-1">
				<text class="name">{{ item.name }}</text>
				<text class="price">¥{{ item.price }}</text>
			</view>

			<view class="line-2">
				<rate-star :value="item.rating" :size="22" readonly />
				<text class="rating">{{ Number(item.rating || 0).toFixed(1) }}</text>
				<text class="sep">·</text>
				<text class="meta">{{ distanceText }}</text>
				<text class="sep">·</text>
				<text class="meta">{{ item.place }}</text>
			</view>

			<view class="line-3">
				<text v-for="t in item.tags" :key="t" class="tag">{{ t }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue'
import RateStar from '../rate-star/rate-star.vue'
import { formatDistance, walkTime } from '../../utils/format.js'
import { MEALS } from '../../common/foods.js'

const props = defineProps({
	item: { type: Object, required: true },
	size: { type: String, default: 'normal' },
	showMeal: { type: Boolean, default: false }
})

const emit = defineEmits(['tap'])

const distanceText = computed(() => formatDistance(props.item.distance))

const mealLabel = computed(() => {
	const m = props.item.meals && props.item.meals[0]
	return m ? MEALS[m].label : ''
})

function onTap() {
	emit('tap', props.item)
}
</script>

<style scoped>
.food-card {
	background: #fff;
	border-radius: 28rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 24rpx rgba(80, 40, 15, 0.06);
	margin-bottom: 24rpx;
}
.cover {
	height: 180rpx;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
}
.food-card--lg .cover {
	height: 280rpx;
}
.emoji {
	font-size: 88rpx;
	line-height: 1;
	filter: drop-shadow(0 6rpx 12rpx rgba(0, 0, 0, 0.16));
}
.food-card--lg .emoji {
	font-size: 132rpx;
}
.flag {
	position: absolute;
	top: 20rpx;
	left: 20rpx;
	height: 40rpx;
	line-height: 40rpx;
	padding: 0 16rpx;
	border-radius: 20rpx;
	background: rgba(255, 255, 255, 0.92);
	color: #d94f10;
	font-size: 20rpx;
	font-weight: 600;
}
.meal {
	position: absolute;
	top: 20rpx;
	right: 20rpx;
	height: 40rpx;
	line-height: 40rpx;
	padding: 0 16rpx;
	border-radius: 20rpx;
	background: rgba(0, 0, 0, 0.28);
	color: #fff;
	font-size: 20rpx;
}
.body {
	padding: 24rpx 28rpx 28rpx;
}
.line-1 {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
}
.name {
	font-size: 32rpx;
	font-weight: 650;
	color: #211b16;
	flex: 1;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	margin-right: 16rpx;
}
.price {
	font-size: 30rpx;
	font-weight: 700;
	color: #ff6b35;
}
.line-2 {
	display: flex;
	align-items: center;
	margin-top: 10rpx;
}
.rating {
	font-size: 22rpx;
	color: #ffa726;
	font-weight: 600;
	margin-left: 8rpx;
}
.sep {
	color: #d6ccc3;
	margin: 0 10rpx;
	font-size: 20rpx;
}
.meta {
	font-size: 22rpx;
	color: #6b6259;
}
.line-3 {
	display: flex;
	flex-wrap: wrap;
	margin-top: 14rpx;
}
.tag {
	height: 36rpx;
	line-height: 36rpx;
	padding: 0 14rpx;
	border-radius: 18rpx;
	background: #fff2ea;
	color: #e2611f;
	font-size: 20rpx;
	margin-right: 12rpx;
}
</style>
