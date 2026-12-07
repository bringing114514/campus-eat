<template>
	<scroll-view
		class="tabs"
		scroll-x
		:scroll-into-view="'tab-' + modelValue"
		scroll-with-animation
	>
		<view
			v-for="c in items"
			:id="'tab-' + c.key"
			:key="c.key"
			class="tab"
			:class="{ 'tab--on': modelValue === c.key }"
			@tap="onPick(c.key)"
		>
			<text class="tab-text">{{ c.name }}</text>
			<view class="tab-bar"></view>
		</view>
	</scroll-view>
</template>

<script setup>
/**
 * 横向标签栏
 * 选中态用字重 + 下划线，不用整块底色
 */
const props = defineProps({
	items: { type: Array, default: () => [] },
	modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

function onPick(key) {
	if (key === props.modelValue) return
	emit('update:modelValue', key)
	emit('change', key)
}
</script>

<style scoped>
.tabs {
	white-space: nowrap;
	width: 100%;
}
.tab {
	display: inline-flex;
	flex-direction: column;
	align-items: center;
	margin-right: 44rpx;
	padding: 10rpx 0 0;
}
.tab:last-child {
	margin-right: 0;
}
.tab-text {
	font-size: 28rpx;
	color: #a8a29e;
	transition: color 0.18s ease;
}
.tab--on .tab-text {
	font-size: 30rpx;
	font-weight: 650;
	color: #1c1917;
}
.tab-bar {
	width: 0;
	height: 6rpx;
	border-radius: 3rpx;
	background: #e8552d;
	margin-top: 10rpx;
	transition: width 0.22s ease;
}
.tab--on .tab-bar {
	width: 40rpx;
}
</style>
