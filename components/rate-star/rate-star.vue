<template>
	<view class="rate">
		<text
			v-for="i in 5"
			:key="i"
			class="star"
			:class="{ 'star--on': i <= activeCount, 'star--half': i === halfIndex }"
			:style="{ fontSize: sizeRpx }"
			@tap="onTap(i)"
		>
			{{ i <= activeCount ? '★' : '☆' }}
		</text>
		<text v-if="showText" class="rate-text" :style="{ fontSize: sizeRpx }">{{ value.toFixed(1) }}</text>
	</view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	value: { type: Number, default: 0 },
	size: { type: [Number, String], default: 26 },
	readonly: { type: Boolean, default: true },
	showText: { type: Boolean, default: false }
})

const emit = defineEmits(['change'])

const sizeRpx = computed(() => `${props.size}rpx`)
const activeCount = computed(() => Math.round(props.value || 0))
const halfIndex = computed(() => -1)

function onTap(index) {
	if (props.readonly) return
	emit('change', index)
}
</script>

<style scoped>
.rate {
	display: flex;
	align-items: center;
}
.star {
	color: #e3d9d0;
	line-height: 1;
	margin-right: 2rpx;
}
.star--on {
	color: #b45309;
}
.rate-text {
	margin-left: 8rpx;
	color: #b45309;
	font-weight: 600;
}
</style>
