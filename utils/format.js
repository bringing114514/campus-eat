/**
 * 格式化工具
 */

export function formatDistance(meter) {
	if (typeof meter !== 'number') return ''
	if (meter < 1000) return `${Math.round(meter)}m`
	return `${(meter / 1000).toFixed(1)}km`
}

export function formatPrice(price) {
	return `¥${price}`
}

/** 按距离给出步行时间（约 1.3m/s，校园内步行速度） */
export function walkTime(meter) {
	const min = Math.max(1, Math.round(meter / 1.3 / 60))
	return `步行 ${min} 分钟`
}

/** 手机号校验 */
export function isPhone(v) {
	return /^1[3-9]\d{9}$/.test(String(v || '').trim())
}

/** 密码强度：至少 6 位，含字母和数字 */
export function isStrongPwd(v) {
	const s = String(v || '')
	return s.length >= 6 && /[a-zA-Z]/.test(s) && /\d/.test(s)
}

export function isNickname(v) {
	const s = String(v || '').trim()
	return s.length >= 2 && s.length <= 12
}

/** 从数组中随机取一个（可排除某个 id，避免连续摇到同一家） */
export function pickRandom(arr, excludeId) {
	if (!arr || !arr.length) return null
	const pool = excludeId ? arr.filter((it) => it._id !== excludeId) : arr
	const list = pool.length ? pool : arr
	return list[Math.floor(Math.random() * list.length)]
}
