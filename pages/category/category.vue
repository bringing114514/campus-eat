<template>
	<view class="u-page">
		<view class="head">
			<text class="u-title-xl">分类</text>
			<text class="u-sub">按口味挑一家</text>
		</view>
		<view class="cats">
			<view
				v-for="c in CATEGORIES"
				:key="c.key"
				class="cat"
				:class="{ 'cat--on': active === c.key }"
				@tap="active = c.key"
			>
				<text class="cat-emoji">{{ c.emoji }}</text>
				<text class="cat-name">{{ c.name }}</text>
			</view>
		</view>
		<view class="list-head">
			<text class="u-title">{{ currentName }}</text>
			<text class="u-cap">{{ list.length }} 家</text>
		</view>
		<food-card v-for="it in list" :key="it._id" :item="it" @tap="goDetail(it)" />
	</view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onMounted } from 'vue'
import FoodCard from '../../components/food-card/food-card.vue'
import { CATEGORIES } from '../../common/foods.js'
import { useFoodList } from '../../composables/useFoods.js'

const active = ref('all')
const { list: allFoods, loadAll } = useFoodList()

const list = computed(() =>
	active.value === 'all' ? allFoods.value : allFoods.value.filter((it) => it.cat === active.value)
)

onMounted(() => {
	loadAll()
})

const currentName = computed(() => {
	const c = CATEGORIES.find((x) => x.key === active.value)
	return c ? c.name : '全部'
})

function goDetail(item) {
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}
</script>

<style scoped>
.head {
	padding: 28rpx 0 24rpx;
	display: flex;
	flex-direction: column;
}
.cats {
	display: flex;
	flex-wrap: wrap;
	margin-bottom: 8rpx;
}
.cat {
	width: 156rpx;
	height: 132rpx;
	margin: 0 16rpx 16rpx 0;
	border-radius: 24rpx;
	background: #fff;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
	border: 2rpx solid transparent;
}
.cat--on {
	background: #ffede4;
	border-color: #ff6b35;
}
.cat-emoji {
	font-size: 40rpx;
	line-height: 1;
}
.cat-name {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #6b6259;
}
.cat--on .cat-name {
	color: #ff6b35;
	font-weight: 600;
}
.list-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 24rpx 0 20rpx;
}
</style>
