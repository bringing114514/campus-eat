/**
 * 云函数调用封装
 * 设计原则：云可用则走云，云不可用（未关联服务空间 / 网络异常）返回 null，
 * 由调用方自动降级到本地存储，保证演示现场不会白屏。
 */

const TOKEN_KEY = 'campus_eat_token'

export function getToken() {
	return uni.getStorageSync(TOKEN_KEY) || ''
}

export function setToken(token) {
	if (token) uni.setStorageSync(TOKEN_KEY, token)
	else uni.removeStorageSync(TOKEN_KEY)
}

export function isCloudAvailable() {
	try {
		return typeof uniCloud !== 'undefined' && uniCloud && typeof uniCloud.callFunction === 'function'
	} catch (e) {
		return false
	}
}

/**
 * @returns {Promise<object|null>} 云函数返回体；云不可用或异常时返回 null
 */
export async function callCloud(name, data = {}) {
	if (!isCloudAvailable()) return null
	try {
		const res = await uniCloud.callFunction({
			name,
			data: { ...data, token: data.token || getToken() }
		})
		const body = res && res.result
		if (!body || typeof body.code === 'undefined') return null
		return body
	} catch (e) {
		console.warn(`[cloud] ${name} 调用失败，降级本地`, e && e.message)
		return null
	}
}

export const userApi = {
	register: (payload) => callCloud('user-center', { action: 'register', ...payload }),
	login: (payload) => callCloud('user-center', { action: 'login', ...payload }),
	getProfile: () => callCloud('user-center', { action: 'getProfile' }),
	updateProfile: (patch) => callCloud('user-center', { action: 'updateProfile', ...patch }),
	removeAccount: () => callCloud('user-center', { action: 'removeAccount' })
}

export const foodApi = {
	list: (params) => callCloud('food-service', { action: 'list', ...params }),
	detail: (id) => callCloud('food-service', { action: 'detail', id }),
	favList: () => callCloud('food-service', { action: 'favList' }),
	favToggle: (foodId) => callCloud('food-service', { action: 'favToggle', foodId }),
	initData: (items, force) => callCloud('food-service', { action: 'initData', items, force })
}
