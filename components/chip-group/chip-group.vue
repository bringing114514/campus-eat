<template>
	<view class="cg">
		<view class="cg-head">
			<text class="cg-label">{{ label }}</text>
			<text v-if="hint" class="cg-hint">{{ hint }}</text>
		</view>
		<view class="cg-items">
			<view
				v-for="opt in options"
				:key="opt.value"
				class="chip"
				:class="{ 'chip--on': modelValue === opt.value }"
				@tap="pick(opt.value)"
			>
				<text class="chip-text">{{ opt.label }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
/**
 * 通用单选 chip 组
 * 决策页的每一行条件都用它，保证视觉一致
 */
const props = defineProps({
	label: { type: String, default: '' },
	options: { type: Array, default: () => [] },
	modelValue: { type: [String, Number], default: '' },
	hint: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

function pick(v) {
	if (v === props.modelValue) return
	emit('update:modelValue', v)
	emit('change', v)
}

// 供自动化测试调用
defineExpose({ pick })
</script>

<style scoped>
.cg {
	margin-bottom: 30rpx;
}
.cg-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: 14rpx;
}
.cg-label {
	font-size: 26rpx;
	color: #78716c;
}
.cg-hint {
	font-size: 21rpx;
	color: #e8552d;
}
.cg-items {
	display: flex;
	flex-wrap: wrap;
}
.chip {
	height: 68rpx;
	padding: 0 30rpx;
	margin: 0 16rpx 16rpx 0;
	border-radius: 34rpx;
	background: #fbf9f6;
	border: 2rpx solid transparent;
	display: flex;
	align-items: center;
	transition: all 0.16s ease;
}
.chip--on {
	background: #fdebe3;
	border-color: #e8552d;
}
.chip-text {
	font-size: 27rpx;
	color: #78716c;
}
.chip--on .chip-text {
	color: #c2410c;
	font-weight: 600;
}
</style>
