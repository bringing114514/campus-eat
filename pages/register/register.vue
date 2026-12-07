<template>
	<view class="u-page">
		<view class="head">
			<text class="u-title-xl">建个账号</text>
			<text class="u-sub">两步就好，之后能收藏和评价</text>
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
				<text class="label">昵称</text>
				<input
					v-model="nickname"
					class="u-input"
					:class="{ 'u-input--error': errors.nickname }"
					maxlength="12"
					placeholder="2-12 个字，别人看到的名字"
					placeholder-class="ph"
					@blur="validateNickname"
				/>
				<text v-if="errors.nickname" class="err">{{ errors.nickname }}</text>
			</view>

			<view class="field">
				<text class="label">密码</text>
				<input
					v-model="password"
					class="u-input"
					:class="{ 'u-input--error': errors.password }"
					password
					placeholder="字母 + 数字，至少 6 位"
					placeholder-class="ph"
					@blur="validatePassword"
				/>
				<text v-if="errors.password" class="err">{{ errors.password }}</text>
			</view>

			<view class="field">
				<text class="label">确认密码</text>
				<input
					v-model="password2"
					class="u-input"
					:class="{ 'u-input--error': errors.password2 }"
					password
					placeholder="再输一次"
					placeholder-class="ph"
					@blur="validatePassword2"
				/>
				<text v-if="errors.password2" class="err">{{ errors.password2 }}</text>
			</view>

			<view class="agree" @tap="agreed = !agreed">
				<view class="checkbox" :class="{ 'checkbox--on': agreed }">
					<text v-if="agreed" class="checkbox-tick">✓</text>
				</view>
				<text class="agree-text">我已阅读并同意《用户协议》</text>
			</view>

			<view class="u-btn u-btn--primary submit" :disabled="loading" @tap="onSubmit">
				{{ loading ? '注册中…' : '注册并登录' }}
			</view>

			<view class="foot">
				<text class="foot-text">已经有账号了？</text>
				<text class="foot-link" @tap="goLogin">去登录</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuth } from '../../composables/useAuth.js'
import { isPhone, isStrongPwd, isNickname } from '../../utils/format.js'

const phone = ref('')
const nickname = ref('')
const password = ref('')
const password2 = ref('')
const agreed = ref(false)
const loading = ref(false)
const errors = reactive({ phone: '', nickname: '', password: '', password2: '' })

const { register } = useAuth()

function validatePhone() {
	if (!phone.value) errors.phone = '请输入手机号'
	else if (!isPhone(phone.value)) errors.phone = '手机号格式不对'
	else errors.phone = ''
	return !errors.phone
}

function validateNickname() {
	if (!nickname.value) errors.nickname = '起个昵称吧'
	else if (!isNickname(nickname.value)) errors.nickname = '昵称需 2-12 个字'
	else errors.nickname = ''
	return !errors.nickname
}

function validatePassword() {
	if (!password.value) errors.password = '设置一个密码'
	else if (!isStrongPwd(password.value)) errors.password = '至少 6 位，且含字母和数字'
	else errors.password = ''
	return !errors.password
}

function validatePassword2() {
	if (!password2.value) errors.password2 = '再输入一次密码'
	else if (password2.value !== password.value) errors.password2 = '两次输入不一致'
	else errors.password2 = ''
	return !errors.password2
}

async function onSubmit() {
	if (loading.value) return
	const checks = [validatePhone(), validateNickname(), validatePassword(), validatePassword2()]
	if (checks.includes(false)) return
	if (!agreed.value) {
		uni.showToast({ title: '请先勾选同意用户协议', icon: 'none' })
		return
	}
	loading.value = true
	try {
		await register({ phone: phone.value, nickname: nickname.value, password: password.value })
		uni.showToast({ title: '注册成功', icon: 'success' })
		setTimeout(() => {
			uni.switchTab({ url: '/pages/mine/mine' })
		}, 600)
	} catch (e) {
		uni.showToast({ title: e.message || '注册失败', icon: 'none' })
	} finally {
		loading.value = false
	}
}

function goLogin() {
	uni.navigateBack()
}
</script>

<style scoped>
.head {
	padding: 60rpx 0 40rpx;
}
.u-sub {
	display: block;
	margin-top: 12rpx;
}
.form {
	margin-top: 20rpx;
}
.field {
	margin-bottom: 26rpx;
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
.agree {
	display: flex;
	align-items: center;
	margin: 8rpx 0 28rpx;
}
.checkbox {
	width: 34rpx;
	height: 34rpx;
	border-radius: 10rpx;
	border: 2rpx solid #d8ccc2;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 14rpx;
}
.checkbox--on {
	background: #e8552d;
	border-color: #e8552d;
}
.checkbox-tick {
	color: #fff;
	font-size: 22rpx;
	line-height: 1;
}
.agree-text {
	font-size: 23rpx;
	color: #a8a29e;
}
.submit {
	width: 100%;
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
