import { ref, computed } from 'vue'
import { userApi, setToken, getToken } from '../api/cloud.js'

const STORAGE_KEY = 'campus_eat_user'
const FAV_KEY = 'campus_eat_fav'

/** 模块级单例：所有页面共享同一份登录态与收藏 */
const user = ref(uni.getStorageSync(STORAGE_KEY) || null)
const favorites = ref(uni.getStorageSync(FAV_KEY) || [])

function persist() {
	uni.setStorageSync(STORAGE_KEY, user.value)
	uni.setStorageSync(FAV_KEY, favorites.value)
}

/**
 * 登录态与收藏管理
 * 优先走 uniCloud 云函数；云不可用时自动降级到本地存储（保证演示不中断）
 */
export function useAuth() {
	const isLogin = computed(() => !!user.value)

	async function login({ phone, password }) {
		const cloud = await userApi.login({ phone, password })
		if (cloud) {
			if (cloud.code !== 0) throw new Error(cloud.msg || '登录失败')
			setToken(cloud.data.token)
			user.value = cloud.data.user
			persist()
			return user.value
		}
		// —— 降级：本地账号表 ——
		return new Promise((resolve, reject) => {
			setTimeout(() => {
				const accounts = uni.getStorageSync('campus_eat_accounts') || []
				const hit = accounts.find((a) => a.phone === phone)
				if (!hit) return reject(new Error('该手机号还没注册'))
				if (hit.password !== password) return reject(new Error('密码不对'))
				user.value = {
					_id: hit._id,
					phone: hit.phone,
					nickname: hit.nickname,
					avatar: hit.avatar || ''
				}
				persist()
				resolve(user.value)
			}, 260)
		})
	}

	async function register({ phone, password, nickname }) {
		const cloud = await userApi.register({ phone, password, nickname })
		if (cloud) {
			if (cloud.code !== 0) throw new Error(cloud.msg || '注册失败')
			setToken(cloud.data.token)
			user.value = cloud.data.user
			persist()
			return user.value
		}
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
			}, 260)
		})
	}

	function logout() {
		user.value = null
		setToken('')
		uni.removeStorageSync(STORAGE_KEY)
	}

	async function updateProfile(patch) {
		if (!user.value) return null
		const cloud = await userApi.updateProfile(patch)
		if (cloud && cloud.code === 0) {
			user.value = cloud.data
		} else {
			user.value = { ...user.value, ...patch }
		}
		persist()
		return user.value
	}

	async function toggleFav(id) {
		const cloud = await userApi.favToggle(id)
		if (cloud && cloud.code === 0) {
			const faved = cloud.data.faved
			if (faved) {
				if (!favorites.value.includes(id)) favorites.value.push(id)
			} else {
				const i = favorites.value.indexOf(id)
				if (i >= 0) favorites.value.splice(i, 1)
			}
			persist()
			return faved
		}
		// 降级：本地
		const idx = favorites.value.indexOf(id)
		if (idx >= 0) favorites.value.splice(idx, 1)
		else favorites.value.push(id)
		persist()
		return favorites.value.includes(id)
	}

	function isFav(id) {
		return favorites.value.includes(id)
	}

	/**
	 * 小程序多页面各自打包一份模块，内存里的 ref 不跨页面共享，
	 * 所以页面 onShow 时统一从 storage 重新读一次，保证显示一致
	 */
	function syncFromStorage() {
		user.value = uni.getStorageSync(STORAGE_KEY) || null
		favorites.value = uni.getStorageSync(FAV_KEY) || []
	}

	return { user, isLogin, favorites, login, register, logout, updateProfile, toggleFav, isFav, syncFromStorage }
}
