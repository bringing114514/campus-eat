<template>
	<view v-if="food" class="detail">
		<view class="hero" :style="{ background: food.cover }">
			<text class="hero-emoji">{{ food.emoji }}</text>
		</view>

		<view class="body">
			<view class="line-1">
				<text class="name">{{ food.name }}</text>
				<text class="price">¥{{ food.price }}</text>
			</view>

			<view class="line-2">
				<rate-star :value="food.rating" :size="26" readonly />
				<text class="rating">{{ food.rating.toFixed(1) }}</text>
				<text class="sep">·</text>
				<text class="meta">{{ food.reviewCount }} 条评价</text>
			</view>

			<view class="info">
				<view class="info-row">
					<text class="info-k">位置</text>
					<text class="info-v">{{ food.place }}</text>
				</view>
				<view class="info-row">
					<text class="info-k">距离</text>
					<text class="info-v">{{ distanceText }} · {{ walkText }}</text>
				</view>
				<view class="info-row">
					<text class="info-k">营业</text>
					<text class="info-v">{{ food.hours }}</text>
				</view>
				<view class="info-row">
					<text class="info-k">适合</text>
					<text class="info-v">{{ mealText }}</text>
				</view>
			</view>

			<view class="tags">
				<text v-for="t in food.tags" :key="t" class="tag">{{ t }}</text>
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
import { getFoodById, MEALS } from '../../common/foods.js'
import { formatDistance, walkTime } from '../../utils/format.js'
import { useAuth } from '../../composables/useAuth.js'
import { useFoodDetail } from '../../composables/useFoodDetail.js'

const { food, load } = useFoodDetail()
const faved = ref(false)
const { toggleFav, isFav, isLogin } = useAuth()

const distanceText = computed(() => (food.value ? formatDistance(food.value.distance) : ''))
const walkText = computed(() => (food.value ? walkTime(food.value.distance) : ''))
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
	padding-bottom: 160rpx;
}
.hero {
	height: 380rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}
.hero-emoji {
	font-size: 180rpx;
	line-height: 1;
	filter: drop-shadow(0 10rpx 20rpx rgba(0, 0, 0, 0.18));
}
.body {
	margin-top: -40rpx;
	background: #fff8f3;
	border-radius: 40rpx 40rpx 0 0;
	padding: 36rpx 32rpx 0;
	position: relative;
}
.line-1 {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
}
.name {
	font-size: 44rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	flex: 1;
	margin-right: 16rpx;
}
.price {
	font-size: 36rpx;
	font-weight: 700;
	color: #ff6b35;
}
.line-2 {
	display: flex;
	align-items: center;
	margin-top: 12rpx;
}
.rating {
	margin-left: 10rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #ffa726;
}
.sep {
	margin: 0 12rpx;
	color: #d6ccc3;
}
.meta {
	font-size: 24rpx;
	color: #6b6259;
}
.info {
	margin-top: 28rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 8rpx 28rpx;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.info-row {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 1rpx solid #f4ece5;
}
.info-row:last-child {
	border-bottom: none;
}
.info-k {
	width: 100rpx;
	font-size: 24rpx;
	color: #a79e95;
}
.info-v {
	flex: 1;
	font-size: 26rpx;
	color: #211b16;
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
	background: #fff2ea;
	color: #e2611f;
	font-size: 22rpx;
	margin: 0 12rpx 12rpx 0;
}
.intro-box {
	margin-top: 20rpx;
	background: linear-gradient(135deg, #fff4ec, #ffe9dd);
	border-radius: 24rpx;
	padding: 24rpx 28rpx;
}
.intro-label {
	display: block;
	font-size: 20rpx;
	color: #c2734a;
	font-weight: 600;
}
.intro {
	display: block;
	margin-top: 10rpx;
	font-size: 26rpx;
	color: #6b4a34;
	line-height: 1.7;
}
.reviews {
	margin-top: 44rpx;
}
.review {
	margin-top: 24rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 24rpx 28rpx;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.review-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
}
.review-user {
	font-size: 24rpx;
	color: #6b6259;
	font-weight: 600;
}
.review-text {
	display: block;
	margin-top: 10rpx;
	font-size: 26rpx;
	color: #211b16;
	line-height: 1.6;
}
.bar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	height: 128rpx;
	background: rgba(255, 255, 255, 0.96);
	border-top: 1rpx solid #f2e8e0;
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
	font-size: 34rpx;
	line-height: 1;
}
.bar-text {
	margin-top: 6rpx;
	font-size: 18rpx;
	color: #8c8177;
}
.bar-main {
	flex: 1;
	margin-left: 16rpx;
}
</style>
