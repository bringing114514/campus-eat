<template>
	<view class="empty">
		<text class="empty-emoji">{{ emoji }}</text>
		<text class="empty-title">{{ title }}</text>
		<text v-if="desc" class="empty-desc">{{ desc }}</text>
		<view v-if="actionText" class="empty-btn" @tap="onAction">{{ actionText }}</view>
	</view>
</template>

<script setup>
const props = defineProps({
	emoji: { type: String, default: '🍽️' },
	title: { type: String, default: '这里什么都没有' },
	desc: { type: String, default: '' },
	actionText: { type: String, default: '' }
})

const emit = defineEmits(['action'])

function onAction() {
	emit('action')
}
</script>

<style scoped>
.empty {
	padding: 80rpx 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.empty-emoji {
	font-size: 96rpx;
	line-height: 1;
	opacity: 0.55;
}
.empty-title {
	margin-top: 24rpx;
	font-size: 28rpx;
	color: #78716c;
	font-weight: 600;
}
.empty-desc {
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #a8a29e;
	text-align: center;
	line-height: 1.6;
}
.empty-btn {
	margin-top: 32rpx;
	height: 72rpx;
	line-height: 72rpx;
	padding: 0 40rpx;
	border-radius: 36rpx;
	background: #fdebe3;
	color: #e8552d;
	font-size: 26rpx;
	font-weight: 600;
}
</style>
