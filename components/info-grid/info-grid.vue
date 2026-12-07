<template>
	<view class="grid">
		<view v-for="it in items" :key="it.k" class="grid-item">
			<text class="grid-k">{{ it.k }}</text>
			<text class="grid-v">{{ it.v }}</text>
		</view>
	</view>
</template>

<script setup>
/**
 * 两列信息网格
 * items: [{ k: '位置', v: '后街 12 号' }, ...]
 */
defineProps({
	items: { type: Array, default: () => [] }
})
</script>

<style scoped>
.grid {
	display: flex;
	flex-wrap: wrap;
	background: #fff;
	border-radius: 24rpx;
	padding: 8rpx 0;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.grid-item {
	width: 50%;
	padding: 20rpx 28rpx;
}
.grid-k {
	display: block;
	font-size: 21rpx;
	color: #a8a29e;
}
.grid-v {
	display: block;
	margin-top: 6rpx;
	font-size: 26rpx;
	color: #1c1917;
	font-weight: 500;
}
</style>
