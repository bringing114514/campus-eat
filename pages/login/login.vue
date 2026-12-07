<template>
	<view class="u-page">
		<view class="head">
			<text class="u-title-xl">欢迎回来</text>
			<text class="u-sub">登录后可以收藏店铺、记录你吃过的每一家</text>
		</view>

		<view class="form">
			<view class="field">
				<text class="label">手机号</text>
				<input
					v-model="phone"
					class="u-input"
					:class="{ 'u-input--error': errors.phone }"
					type="number"
					maxlength="11"
					placeholder="11 位手机号"
					placeholder-class="ph"
					@blur="validatePhone"
				/>
				<text v-if="errors.phone" class="err">{{ errors.phone }}</text>
			</view>

			<view class="field">
				<text class="label">密码</text>
				<input
					v-model="password"
					class="u-input"
					:class="{ 'u-input--error': errors.password }"
					:password="!showPwd"
					placeholder="字母 + 数字，至少 6 位"
					placeholder-class="ph"
					@blur="validatePassword"
				/>
				<text v-if="errors.password" class="err">{{ errors.password }}</text>
				<text class="eye" @tap="showPwd = !showPwd">{{ showPwd ? '隐藏' : '显示' }}</text>
			</view>

			<view class="u-btn u-btn--primary submit" :disabled="loading" @tap="onSubmit">
				{{ loading ? '登录中…' : '登录' }}
			</view>

			<view class="foot">
				<text class="foot-text">还没有账号？</text>
				<text class="foot-link" @tap="goRegister">立即注册</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuth } from '../../composables/useAuth.js'
import { isPhone, isStrongPwd } from '../../utils/format.js'

const phone = ref('')
const password = ref('')
const showPwd = ref(false)
const loading = ref(false)
const errors = reactive({ phone: '', password: '' })

const { login } = useAuth()

function validatePhone() {
	if (!phone.value) errors.phone = '请输入手机号'
	else if (!isPhone(phone.value)) errors.phone = '手机号格式不对'
	else errors.phone = ''
	return !errors.phone
}

function validatePassword() {
	if (!password.value) errors.password = '请输入密码'
	else if (password.value.length < 6) errors.password = '密码至少 6 位'
	else errors.password = ''
	return !errors.password
}

async function onSubmit() {
	if (loading.value) return
	const ok = validatePhone() & validatePassword()
	if (!ok) return
	loading.value = true
	try {
		await login({ phone: phone.value, password: password.value })
		uni.showToast({ title: '登录成功', icon: 'success' })
		setTimeout(() => {
			uni.switchTab({ url: '/pages/mine/mine' })
		}, 600)
	} catch (e) {
		uni.showToast({ title: e.message || '登录失败', icon: 'none' })
	} finally {
		loading.value = false
	}
}

function goRegister() {
	uni.navigateTo({ url: '/pages/register/register' })
}
</script>

<style scoped>
.head {
	padding: 60rpx 0 40rpx;
}
.u-sub {
	display: block;
	margin-top: 12rpx;
	line-height: 1.6;
}
.form {
	margin-top: 20rpx;
}
.field {
	position: relative;
	margin-bottom: 28rpx;
}
.label {
	display: block;
	font-size: 24rpx;
	color: #a8a29e;
	margin-bottom: 12rpx;
}
.ph {
	color: #c9bfb6;
	font-size: 28rpx;
}
.err {
	display: block;
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #d94f4f;
}
.eye {
	position: absolute;
	right: 24rpx;
	top: 62rpx;
	font-size: 22rpx;
	color: #e8552d;
}
.submit {
	width: 100%;
	margin-top: 20rpx;
}
.foot {
	margin-top: 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}
.foot-text {
	font-size: 24rpx;
	color: #a8a29e;
}
.foot-link {
	font-size: 24rpx;
	color: #e8552d;
	font-weight: 600;
	margin-left: 6rpx;
}
</style>
