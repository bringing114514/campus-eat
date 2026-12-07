<template>
	<view class="u-page">
		<view class="head">
			<text class="u-title-xl">分类</text>
			<text class="sub">按口味挑一家，40 家都在里面</text>
		</view>

		<!-- 文字标签栏：选中态用字重 + 下划线，不用整块底色 -->
		<scroll-view class="tabs" scroll-x :scroll-into-view="scrollInto" scroll-with-animation enable-flex>
			<view
				v-for="c in CATEGORIES"
				:id="'tab-' + c.key"
				:key="c.key"
				class="tab"
				:class="{ 'tab--on': active === c.key }"
				@tap="active = c.key"
			>
				<text class="tab-text">{{ c.name }}</text>
				<view class="tab-bar"></view>
			</view>
		</scroll-view>

		<view class="list-head">
			<text class="u-title">{{ currentName }}</text>
			<text class="u-cap">{{ list.length }} 家</text>
		</view>

		<food-card v-for="it in list" :key="it._id" :item="it" @tap="goDetail(it)" />

		<empty-state
			v-if="!list.length"
			emoji="🍽️"
			title="这一类暂时没有"
			desc="换个分类看看"
		/>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoodCard from '../../components/food-card/food-card.vue'
import EmptyState from '../../components/empty-state/empty-state.vue'
import { CATEGORIES } from '../../common/foods.js'
import { useFoodList } from '../../composables/useFoods.js'

const active = ref('all')
const scrollInto = ref('tab-all')

const { list: allFoods, loadAll } = useFoodList()

const list = computed(() =>
	active.value === 'all' ? allFoods.value : allFoods.value.filter((it) => it.cat === active.value)
)

const currentName = computed(() => {
	const c = CATEGORIES.find((x) => x.key === active.value)
	return c ? c.name : '全部'
})

function goDetail(item) {
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}

onMounted(() => {
	loadAll()
})
</script>

<style scoped>
.head {
	padding: 28rpx 0 8rpx;
	display: flex;
	flex-direction: column;
}
.sub {
	display: block;
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #a8a29e;
}

/* ---------- 标签栏 ---------- */
.tabs {
	margin: 24rpx 0 0;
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

/* ---------- 列表 ---------- */
.list-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 36rpx 0 22rpx;
}
</style>
