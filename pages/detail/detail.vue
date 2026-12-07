<template>
	<view v-if="food" class="detail">
		<!-- 头图：全宽实拍，标题压在图上的暗角里 -->
		<view class="hero">
			<image class="hero-img" :src="cover" mode="aspectFill" />
			<view class="hero-mask"></view>
			<view class="hero-text">
				<text class="hero-name">{{ food.name }}</text>
				<view class="hero-row">
					<text class="hero-price">¥{{ food.price }}</text>
					<text class="hero-sep">·</text>
					<text class="hero-meta">人均 · {{ food.place }}</text>
				</view>
			</view>
		</view>

		<view class="body">
			<!-- 评分 + 拥堵 -->
			<view class="score-row">
				<view class="score-left">
					<rate-star :value="food.rating" :size="26" readonly />
					<text class="score-num">{{ Number(food.rating || 0).toFixed(1) }}</text>
					<text class="score-count">{{ food.reviewCount }} 条评价</text>
				</view>
				<view class="crowd-chip">
					<view class="u-dot" :style="{ background: crowd.color }"></view>
					<text class="crowd-text">{{ crowd.text }}</text>
				</view>
			</view>

			<!-- 两列信息网格 -->
			<view class="grid">
				<view class="grid-item">
					<text class="grid-k">位置</text>
					<text class="grid-v">{{ food.place }}</text>
				</view>
				<view class="grid-item">
					<text class="grid-k">距离</text>
					<text class="grid-v">{{ distanceText }}</text>
				</view>
				<view class="grid-item">
					<text class="grid-k">步行</text>
					<text class="grid-v">{{ walkText }}</text>
				</view>
				<view class="grid-item">
					<text class="grid-k">营业</text>
					<text class="grid-v">{{ food.hours }}</text>
				</view>
			</view>

			<view class="tags">
				<text v-for="t in food.tags" :key="t" class="tag">{{ t }}</text>
				<text class="tag tag--plain">适合 {{ mealText }}</text>
			</view>

			<view class="intro-box">
				<text class="intro-label">一句话推荐</text>
				<text class="intro">{{ food.intro }}</text>
			</view>

			<view class="reviews">
				<text class="u-title">同学怎么说</text>
				<view v-for="(r, i) in reviews" :key="i" class="review">
					<view class="review-head">
						<text class="review-user">{{ r.user }}</text>
						<rate-star :value="r.star" :size="20" readonly />
					</view>
					<text class="review-text">{{ r.text }}</text>
				</view>
			</view>
		</view>

		<view class="bar">
			<view class="bar-icon" @tap="onFav">
				<text class="bar-emoji">{{ faved ? '❤️' : '🤍' }}</text>
				<text class="bar-text">{{ faved ? '已收藏' : '收藏' }}</text>
			</view>
			<view class="bar-icon" @tap="copyAddress">
				<text class="bar-emoji">📋</text>
				<text class="bar-text">复制</text>
			</view>
			<view class="bar-icon" @tap="onShare">
				<text class="bar-emoji">🔗</text>
				<text class="bar-text">分享</text>
			</view>
			<view class="u-btn u-btn--primary bar-main" @tap="navigate">导航过去</view>
		</view>
	</view>

	<empty-state v-else emoji="🤔" title="没找到这家店" desc="可能链接过期了" />
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import RateStar from '../../components/rate-star/rate-star.vue'
import EmptyState from '../../components/empty-state/empty-state.vue'
import { MEALS } from '../../common/foods.js'
import { formatDistance, walkTime } from '../../utils/format.js'
import { foodCover } from '../../utils/cover.js'
import { getCrowd } from '../../utils/crowd.js'
import { useAuth } from '../../composables/useAuth.js'
import { useFoodDetail } from '../../composables/useFoodDetail.js'

const { food, load } = useFoodDetail()
const faved = ref(false)
const { toggleFav, isFav, isLogin } = useAuth()

const cover = computed(() => foodCover(food.value))
const distanceText = computed(() => (food.value ? formatDistance(food.value.distance) : ''))
const walkText = computed(() => (food.value ? walkTime(food.value.distance) : ''))
const crowd = computed(() => getCrowd(food.value))
const mealText = computed(() =>
	food.value ? food.value.meals.map((m) => MEALS[m].label).join(' / ') : ''
)

const reviews = [
	{ user: '匿名同学', star: 5, text: '分量足，味道稳定，比外卖强。' },
	{ user: '住在 3 栋', star: 4, text: '人多的时候要等一会儿，味道没得说。' },
	{ user: '跑操选手', star: 5, text: '下课直接冲，五分钟就能吃上。' }
]

onLoad(async (options) => {
	const id = options && options.id
	await load(id)
	if (food.value) {
		faved.value = isFav(food.value._id)
		uni.setNavigationBarTitle({ title: food.value.name })
	}
})

async function onFav() {
	if (!isLogin.value) {
		uni.showModal({
			title: '还没登录',
			content: '登录后才能收藏，去登录？',
			success: (r) => {
				if (r.confirm) uni.navigateTo({ url: '/pages/login/login' })
			}
		})
		return
	}
	const result = await toggleFav(food.value._id)
	faved.value = result
	uni.showToast({ title: result ? '已收藏' : '已取消', icon: 'none' })
}

function copyAddress() {
	uni.setClipboardData({
		data: `${food.value.name} · ${food.value.place}`,
		success: () => uni.showToast({ title: '地址已复制', icon: 'none' })
	})
}

function onShare() {
	uni.showActionSheet({
		itemList: ['分享给微信好友', '复制链接'],
		success: (res) => {
			if (res.tapIndex === 1) {
				uni.setClipboardData({ data: `我在【今天吃啥】发现一家：${food.value.name}` })
			} else {
				uni.showToast({ title: '演示环境不支持转发', icon: 'none' })
			}
		}
	})
}

function navigate() {
	uni.openLocation({
		latitude: food.value.location.latitude,
		longitude: food.value.location.longitude,
		name: food.value.name,
		address: food.value.place
	})
}
</script>

<style scoped>
.detail {
	min-height: 100vh;
	padding-bottom: 170rpx;
	background: #f7f6f3;
}

/* ---------- 头图 ---------- */
.hero {
	position: relative;
	width: 100%;
	height: 520rpx;
	background: #efeae4;
}
.hero-img {
	width: 100%;
	height: 520rpx;
	display: block;
}
.hero-mask {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 300rpx;
	background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.18) 45%, rgba(0, 0, 0, 0.76) 100%);
}
.hero-text {
	position: absolute;
	left: 36rpx;
	right: 36rpx;
	bottom: 44rpx;
}
.hero-name {
	display: block;
	font-size: 48rpx;
	font-weight: 700;
	color: #fff;
	letter-spacing: -1rpx;
	text-shadow: 0 3rpx 12rpx rgba(0, 0, 0, 0.4);
}
.hero-row {
	display: flex;
	align-items: baseline;
	margin-top: 12rpx;
}
.hero-price {
	font-size: 38rpx;
	font-weight: 700;
	color: #fff;
	text-shadow: 0 3rpx 12rpx rgba(0, 0, 0, 0.4);
}
.hero-sep {
	margin: 0 12rpx;
	color: rgba(255, 255, 255, 0.55);
	font-size: 22rpx;
}
.hero-meta {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.88);
	text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.35);
}

/* ---------- 内容 ---------- */
.body {
	background: #f7f6f3;
	border-radius: 36rpx 36rpx 0 0;
	margin-top: -36rpx;
	position: relative;
	padding: 36rpx 32rpx 0;
}

.score-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: #fff;
	border-radius: 24rpx;
	padding: 24rpx 28rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.score-left {
	display: flex;
	align-items: center;
}
.score-num {
	font-size: 28rpx;
	font-weight: 700;
	color: #b45309;
	margin-left: 10rpx;
}
.score-count {
	font-size: 22rpx;
	color: #a8a29e;
	margin-left: 14rpx;
}
.crowd-chip {
	display: flex;
	align-items: center;
	background: #faf7f3;
	border-radius: 20rpx;
	padding: 8rpx 18rpx;
}
.crowd-text {
	font-size: 21rpx;
	color: #78716c;
}

.grid {
	display: flex;
	flex-wrap: wrap;
	margin-top: 20rpx;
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

.tags {
	display: flex;
	flex-wrap: wrap;
	margin-top: 24rpx;
}
.tag {
	height: 44rpx;
	line-height: 44rpx;
	padding: 0 20rpx;
	border-radius: 22rpx;
	background: #fdebe3;
	color: #c2410c;
	font-size: 21rpx;
	margin: 0 12rpx 12rpx 0;
}
.tag--plain {
	background: #faf7f3;
	color: #78716c;
}

.intro-box {
	margin-top: 12rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 26rpx 28rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.intro-label {
	display: block;
	font-size: 20rpx;
	color: #a8a29e;
}
.intro {
	display: block;
	margin-top: 10rpx;
	font-size: 27rpx;
	color: #1c1917;
	line-height: 1.7;
}

.reviews {
	margin-top: 44rpx;
}
.review {
	margin-top: 20rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 24rpx 28rpx;
	box-shadow: 0 4rpx 20rpx rgba(28, 25, 23, 0.05);
}
.review-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
}
.review-user {
	font-size: 23rpx;
	color: #78716c;
	font-weight: 600;
}
.review-text {
	display: block;
	margin-top: 10rpx;
	font-size: 26rpx;
	color: #1c1917;
	line-height: 1.65;
}

/* ---------- 底部栏 ---------- */
.bar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	height: 132rpx;
	background: rgba(255, 255, 255, 0.97);
	border-top: 1rpx solid #efeae4;
	display: flex;
	align-items: center;
	padding: 0 32rpx calc(env(safe-area-inset-bottom) / 2);
}
.bar-icon {
	width: 96rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.bar-emoji {
	font-size: 32rpx;
	line-height: 1;
}
.bar-text {
	margin-top: 6rpx;
	font-size: 18rpx;
	color: #a8a29e;
}
.bar-main {
	flex: 1;
	margin-left: 16rpx;
	height: 88rpx;
}
</style>
