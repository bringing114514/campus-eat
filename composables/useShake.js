import { ref, onMounted, onUnmounted } from 'vue'

/**
 * 摇一摇 —— 移动端独有能力，Web 无法实现
 * 微信小程序不需要申请权限，直接可用
 *
 * @param {(power:number)=>void} onShake 触发回调
 * @param {{threshold?:number, cooldown?:number}} options
 */
export function useShake(onShake, options = {}) {
	const threshold = options.threshold || 1.75
	const cooldown = options.cooldown || 1200

	const supported = ref(true)
	const shaking = ref(false)
	const lastPower = ref(0)

	let lastTrigger = 0
	let listening = false

	function handler(res) {
		const { x = 0, y = 0, z = 0 } = res || {}
		// 静止时合加速度约等于 1g（重力），摇晃时明显超过
		const power = Math.sqrt(x * x + y * y + z * z)
		lastPower.value = Number(power.toFixed(2))
		const now = Date.now()
		if (power >= threshold && now - lastTrigger > cooldown) {
			lastTrigger = now
			shaking.value = true
			if (typeof onShake === 'function') onShake(power)
			setTimeout(() => {
				shaking.value = false
			}, 400)
		}
	}

	function start() {
		if (listening) return
		try {
			uni.startAccelerometer({
				interval: 'game',
				success: () => {
					uni.onAccelerometerChange(handler)
					listening = true
				},
				fail: () => {
					supported.value = false
				}
			})
		} catch (e) {
			supported.value = false
		}
	}

	function stop() {
		if (!listening) return
		try {
			uni.offAccelerometerChange(handler)
			uni.stopAccelerometer()
		} catch (e) {
			// 忽略：部分端不支持 stopAccelerometer
		}
		listening = false
	}

	onMounted(start)
	onUnmounted(stop)

	return { supported, shaking, lastPower, start, stop }
}
