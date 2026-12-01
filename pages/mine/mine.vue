<template>
	<view class="u-page">
		<!-- 未登录 -->
		<view v-if="!isLogin" class="guest u-card">
			<text class="guest-emoji">🍜</text>
			<text class="guest-title">还没登录</text>
			<text class="guest-desc">登录后能收藏店铺、记录你吃过的每一家</text>
			<view class="u-btn u-btn--primary guest-btn" @tap="goLogin">手机号登录</view>
			<view class="guest-link" @tap="goRegister">还没有账号？去注册</view>
		</view>

		<!-- 已登录 -->
		<view v-else class="profile">
			<view class="profile-card">
				<view class="avatar" @tap="changeAvatar">
					<image v-if="user.avatar" class="avatar-img" :src="user.avatar" mode="aspectFill" />
					<text v-else class="avatar-text">{{ user.nickname.slice(0, 1) }}</text>
					<view class="avatar-edit">换</view>
				</view>
				<view class="profile-info">
					<view class="nick-row">
						<text class="nick">{{ user.nickname }}</text>
						<text class="edit" @tap="editNickname">改</text>
					</view>
					<text class="phone">{{ maskPhone(user.phone) }}</text>
				</view>
			</view>

			<view class="stats">
				<view class="stat">
					<text class="stat-num">{{ favorites.length }}</text>
					<text class="stat-label">收藏</text>
				</view>
				<view class="stat">
					<text class="stat-num">{{ user.createdDays || 1 }}</text>
					<text class="stat-label">使用天数</text>
				</view>
				<view class="stat">
					<text class="stat-num">{{ reviewsCount }}</text>
					<text class="stat-label">评价</text>
				</view>
			</view>

			<view class="section-head">
				<text class="u-title">我的收藏</text>
				<text class="u-cap">{{ favList.length }} 家</text>
			</view>

			<view v-for="it in favList" :key="it._id" class="fav-row">
				<view class="fav-main" @tap="goDetail(it)">
					<view class="fav-cover" :style="{ background: it.cover }">
						<text class="fav-emoji">{{ it.emoji }}</text>
					</view>
					<view class="fav-info">
						<text class="fav-name">{{ it.name }}</text>
						<text class="fav-meta">¥{{ it.price }} · {{ it.place }}</text>
					</view>
				</view>
				<view class="fav-del" @tap="removeFav(it)">删除</view>
			</view>

			<empty-state
				v-if="!favList.length"
				emoji="🤍"
				title="还没有收藏"
				desc="在首页或分类里点开一家，点个收藏"
				action-text="去逛逛"
				@action="goHome"
			/>

			<view class="tools">
				<view class="tool-row" @tap="clearCache">
					<text class="tool-label">清除本地缓存</text>
					<text class="tool-arrow">›</text>
				</view>
				<view class="tool-row" @tap="showAbout">
					<text class="tool-label">关于今天吃啥</text>
					<text class="tool-arrow">›</text>
				</view>
				<view class="tool-row tool-row--danger" @tap="onLogout">
					<text class="tool-label">退出登录</text>
					<text class="tool-arrow">›</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import EmptyState from '../../components/empty-state/empty-state.vue'
import { getFoodById } from '../../common/foods.js'
import { useAuth } from '../../composables/useAuth.js'

const { user, isLogin, favorites, logout, updateProfile, toggleFav, syncFromStorage } = useAuth()
const reviewsCount = ref(0)

onShow(() => {
	syncFromStorage()
})

const favList = computed(() => favorites.value.map((id) => getFoodById(id)).filter(Boolean))

function maskPhone(p) {
	return p ? p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : ''
}

function goLogin() {
	uni.navigateTo({ url: '/pages/login/login' })
}

function goRegister() {
	uni.navigateTo({ url: '/pages/register/register' })
}

function goHome() {
	uni.switchTab({ url: '/pages/index/index' })
}

function goDetail(item) {
	uni.navigateTo({ url: `/pages/detail/detail?id=${item._id}` })
}

function removeFav(item) {
	uni.showModal({
		title: '取消收藏',
		content: `不再收藏「${item.name}」？`,
		success: async (r) => {
			if (r.confirm) {
				await toggleFav(item._id)
				uni.showToast({ title: '已删除', icon: 'none' })
			}
		}
	})
}

function changeAvatar() {
	uni.chooseImage({
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album', 'camera'],
		success: async (res) => {
			const path = res.tempFilePaths[0]
			await updateProfile({ avatar: path })
			uni.showToast({ title: '头像已更新', icon: 'none' })
		},
		fail: (err) => {
			uni.showToast({ title: '取消选择', icon: 'none' })
			console.log('[mine] chooseImage fail', err)
		}
	})
}

function editNickname() {
	uni.showModal({
		title: '修改昵称',
		editable: true,
		placeholderText: '2-12 个字',
		content: user.value.nickname,
		success: async (r) => {
			if (!r.confirm) return
			const v = (r.content || '').trim()
			if (v.length < 2 || v.length > 12) {
				uni.showToast({ title: '昵称需 2-12 个字', icon: 'none' })
				return
			}
			await updateProfile({ nickname: v })
			uni.showToast({ title: '已保存', icon: 'success' })
		}
	})
}

function clearCache() {
	uni.showModal({
		title: '清除缓存',
		content: '会清掉收藏记录，登录态保留',
		success: (r) => {
			if (!r.confirm) return
			uni.removeStorageSync('campus_eat_fav')
			favorites.value = []
			uni.showToast({ title: '已清除', icon: 'none' })
		}
	})
}

function showAbout() {
	uni.showModal({
		title: '关于',
		content: '今天吃啥 · 成都学院周边版\nPBL项目实践5 课程作业\nVue3 组合式 API + uniapp + uniCloud',
		showCancel: false
	})
}

function onLogout() {
	uni.showModal({
		title: '退出登录',
		content: '确定要退出吗？',
		success: (r) => {
			if (r.confirm) {
				logout()
				uni.showToast({ title: '已退出', icon: 'none' })
			}
		}
	})
}
</script>

<style scoped>
.guest {
	margin-top: 120rpx;
	padding: 56rpx 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.guest-emoji {
	font-size: 96rpx;
	line-height: 1;
}
.guest-title {
	margin-top: 24rpx;
	font-size: 34rpx;
	font-weight: 700;
}
.guest-desc {
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #8c8177;
	text-align: center;
	line-height: 1.6;
}
.guest-btn {
	width: 100%;
	margin-top: 40rpx;
}
.guest-link {
	margin-top: 24rpx;
	font-size: 24rpx;
	color: #ff6b35;
}

.profile {
	padding-top: 28rpx;
}
.profile-card {
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 28rpx;
	padding: 32rpx;
	box-shadow: 0 8rpx 24rpx rgba(80, 40, 15, 0.06);
}
.avatar {
	width: 128rpx;
	height: 128rpx;
	border-radius: 64rpx;
	background: linear-gradient(135deg, #ffb08a, #ff6b35);
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	overflow: hidden;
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
.profile-info {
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
}
.edit {
	margin-left: 16rpx;
	font-size: 20rpx;
	color: #ff6b35;
	border: 1rpx solid #ffd0ba;
	border-radius: 14rpx;
	padding: 2rpx 12rpx;
}
.phone {
	display: block;
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #a79e95;
}

.stats {
	display: flex;
	margin-top: 20rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 28rpx 0;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	border-right: 1rpx solid #f4ece5;
}
.stat:last-child {
	border-right: none;
}
.stat-num {
	font-size: 40rpx;
	font-weight: 700;
	color: #211b16;
}
.stat-label {
	margin-top: 4rpx;
	font-size: 22rpx;
	color: #a79e95;
}

.section-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 40rpx 0 20rpx;
}

.fav-row {
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 24rpx;
	padding: 20rpx 24rpx;
	margin-bottom: 16rpx;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.fav-main {
	flex: 1;
	display: flex;
	align-items: center;
}
.fav-cover {
	width: 88rpx;
	height: 88rpx;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}
.fav-emoji {
	font-size: 44rpx;
	line-height: 1;
}
.fav-info {
	margin-left: 20rpx;
	flex: 1;
}
.fav-name {
	display: block;
	font-size: 28rpx;
	font-weight: 600;
}
.fav-meta {
	display: block;
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #a79e95;
}
.fav-del {
	font-size: 22rpx;
	color: #d94f4f;
	padding: 10rpx 16rpx;
}

.tools {
	margin-top: 40rpx;
	background: #fff;
	border-radius: 24rpx;
	overflow: hidden;
	box-shadow: 0 6rpx 18rpx rgba(80, 40, 15, 0.05);
}
.tool-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 28rpx;
	border-bottom: 1rpx solid #f4ece5;
}
.tool-row:last-child {
	border-bottom: none;
}
.tool-label {
	font-size: 28rpx;
	color: #211b16;
}
.tool-row--danger .tool-label {
	color: #d94f4f;
}
.tool-arrow {
	font-size: 28rpx;
	color: #c9bfb6;
}
</style>
