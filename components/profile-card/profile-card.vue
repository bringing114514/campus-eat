<template>
	<view class="pc">
		<view class="avatar" @tap="$emit('avatar')">
			<image v-if="user.avatar" class="avatar-img" :src="user.avatar" mode="aspectFill" />
			<text v-else class="avatar-text">{{ initial }}</text>
			<view class="avatar-edit">换</view>
		</view>
		<view class="info">
			<view class="nick-row">
				<text class="nick">{{ user.nickname }}</text>
				<text class="edit" @tap="$emit('editNickname')">改</text>
			</view>
			<text class="phone">{{ phoneMasked }}</text>
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	user: { type: Object, default: () => ({ nickname: '', phone: '', avatar: '' }) }
})

defineEmits(['avatar', 'editNickname'])

const initial = computed(() => (props.user.nickname || '?').slice(0, 1))

const phoneMasked = computed(() => {
	const p = props.user.phone || ''
	return p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
})
</script>

<style scoped>
.pc {
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 28rpx;
	padding: 32rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.avatar {
	width: 128rpx;
	height: 128rpx;
	border-radius: 64rpx;
	background: linear-gradient(160deg, #f0733f, #e8552d);
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	overflow: hidden;
	flex-shrink: 0;
}
.avatar-img {
	width: 128rpx;
	height: 128rpx;
}
.avatar-text {
	font-size: 52rpx;
	color: #fff;
	font-weight: 700;
}
.avatar-edit {
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 32rpx;
	line-height: 32rpx;
	text-align: center;
	font-size: 18rpx;
	color: #fff;
	background: rgba(0, 0, 0, 0.34);
}
.info {
	margin-left: 28rpx;
	flex: 1;
}
.nick-row {
	display: flex;
	align-items: center;
}
.nick {
	font-size: 34rpx;
	font-weight: 700;
	color: #1c1917;
}
.edit {
	margin-left: 16rpx;
	font-size: 20rpx;
	color: #e8552d;
	border: 1rpx solid #f5c4b2;
	border-radius: 14rpx;
	padding: 2rpx 12rpx;
}
.phone {
	display: block;
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #a8a29e;
}
</style>
