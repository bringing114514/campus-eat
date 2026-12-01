import { ref, computed } from 'vue'

const STORAGE_KEY = 'campus_eat_user'
const FAV_KEY = 'campus_eat_fav'

/** 模块级单例：所有页面共享同一份登录态 */
const user = ref(uni.getStorageSync(STORAGE_KEY) || null)
const favorites = ref(uni.getStorageSync(FAV_KEY) || [])

function persist() {
	uni.setStorageSync(STORAGE_KEY, user.value)
	uni.setStorageSync(FAV_KEY, favorites.value)
}

/**
 * 登录态与收藏管理
 * 当前实现：本地存储（uniCloud 服务空间就绪后，内部替换为云函数调用，对外接口不变）
 */
export function useAuth() {
	const isLogin = computed(() => !!user.value)

	function login({ phone, password }) {
		return new Promise((resolve, reject) => {
			// —— 云函数挂载点 ——
			// 云服务空间就绪后改为：
			// uniCloud.callFunction({ name: 'user-center', data: { action: 'login', phone, password } })
			setTimeout(() => {
				const accounts = uni.getStorageSync('campus_eat_accounts') || []
				const hit = accounts.find((a) => a.phone === phone)
				if (!hit) return reject(new Error('该手机号还没注册'))
				if (hit.password !== password) return reject(new Error('密码不对'))
				user.value = { _id: hit._id, phone: hit.phone, nickname: hit.nickname, avatar: hit.avatar || '' }
				persist()
				resolve(user.value)
			}, 320)
		})
	}

	function register({ phone, password, nickname }) {
		return new Promise((resolve, reject) => {
			setTimeout(() => {
				const accounts = uni.getStorageSync('campus_eat_accounts') || []
				if (accounts.some((a) => a.phone === phone)) {
					return reject(new Error('这个手机号已经注册过了'))
				}
				const account = {
					_id: `u_${Date.now()}`,
					phone,
					password,
					nickname,
					avatar: '',
					createdAt: Date.now()
				}
				accounts.push(account)
				uni.setStorageSync('campus_eat_accounts', accounts)
				user.value = { _id: account._id, phone, nickname, avatar: '' }
				persist()
				resolve(user.value)
			}, 320)
		})
	}

	function logout() {
		user.value = null
		uni.removeStorageSync(STORAGE_KEY)
	}

	function updateProfile(patch) {
		if (!user.value) return
		user.value = { ...user.value, ...patch }
		persist()
	}

	function toggleFav(id) {
		const idx = favorites.value.indexOf(id)
		if (idx >= 0) favorites.value.splice(idx, 1)
		else favorites.value.push(id)
		persist()
		return favorites.value.includes(id)
	}

	function isFav(id) {
		return favorites.value.includes(id)
	}

	return { user, isLogin, favorites, login, register, logout, updateProfile, toggleFav, isFav }
}
