import { ref, computed, onUnmounted } from 'vue'

const WEATHER_CODE = {
	0: { text: '晴', emoji: '☀️', rainy: false },
	1: { text: '晴间多云', emoji: '🌤️', rainy: false },
	2: { text: '多云', emoji: '⛅', rainy: false },
	3: { text: '阴', emoji: '☁️', rainy: false },
	45: { text: '有雾', emoji: '🌫️', rainy: false },
	48: { text: '雾凇', emoji: '🌫️', rainy: false },
	51: { text: '小毛雨', emoji: '🌦️', rainy: true },
	53: { text: '毛毛雨', emoji: '🌦️', rainy: true },
	55: { text: '密毛雨', emoji: '🌧️', rainy: true },
	61: { text: '小雨', emoji: '🌧️', rainy: true },
	63: { text: '中雨', emoji: '🌧️', rainy: true },
	65: { text: '大雨', emoji: '⛈️', rainy: true },
	80: { text: '阵雨', emoji: '🌦️', rainy: true },
	81: { text: '强阵雨', emoji: '🌧️', rainy: true },
	82: { text: '暴雨', emoji: '⛈️', rainy: true },
	95: { text: '雷阵雨', emoji: '⛈️', rainy: true },
	96: { text: '雷雨冰雹', emoji: '⛈️', rainy: true },
	99: { text: '强雷雨', emoji: '⛈️', rainy: true }
}

function resolvePeriod(hour) {
	if (hour >= 5 && hour < 10) return 'breakfast'
	if (hour >= 10 && hour < 14) return 'lunch'
	if (hour >= 14 && hour < 20) return 'dinner'
	return 'night'
}

/**
 * 场景上下文：当前时段 + 天气 → 推荐语
 * 这是本项目的"场景化"内核，把时间/天气变成推荐依据
 */
export function useContext(options = {}) {
	const now = ref(new Date())
	const weather = ref({ text: '晴', emoji: '☀️', rainy: false, temp: null, source: 'default' })

	let timer = null
	timer = setInterval(() => {
		now.value = new Date()
	}, 60 * 1000)
	onUnmounted(() => {
		if (timer) clearInterval(timer)
	})

	const hour = computed(() => now.value.getHours())
	const minute = computed(() => now.value.getMinutes())
	const period = computed(() => resolvePeriod(hour.value))

	const clock = computed(
		() => `${String(hour.value).padStart(2, '0')}:${String(minute.value).padStart(2, '0')}`
	)

	const periodLabel = computed(
		() =>
			({
				breakfast: '早餐时间',
				lunch: '午餐时间',
				dinner: '晚餐时间',
				night: '夜宵时间'
			})[period.value]
	)

	const periodHint = computed(() => {
		const rainy = weather.value.rainy
		const map = {
			breakfast: rainy ? '下雨天，找家近的热乎早饭' : '趁早八前的空档，吃点热的',
			lunch: rainy ? '下雨就别跑远了，找个近的' : '正赶上饭点，挑个不用排队的',
			dinner: rainy ? '雨天路上滑，近的先看' : '今天想吃点什么',
			night: rainy ? '雨夜来点热汤面' : '夜宵时间，宿舍局走起'
		}
		return map[period.value]
	})

	/**
	 * 拉天气：Open-Meteo 免费、无需 key
	 * 失败静默降级为默认值，绝不阻塞首页渲染
	 */
	function loadWeather(lat = 30.72, lng = 103.96) {
		return new Promise((resolve) => {
			uni.request({
				url: `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code`,
				method: 'GET',
				timeout: 5000,
				success: (res) => {
					const cur = res && res.data && res.data.current
					if (cur && typeof cur.weather_code === 'number') {
						const meta = WEATHER_CODE[cur.weather_code] || {
							text: '未知',
							emoji: '🌡️',
							rainy: false
						}
						weather.value = {
							text: meta.text,
							emoji: meta.emoji,
							rainy: meta.rainy,
							temp: cur.temperature_2m,
							source: 'open-meteo'
						}
					}
					resolve(weather.value)
				},
				fail: () => resolve(weather.value)
			})
		})
	}

	return { now, clock, hour, minute, period, periodLabel, periodHint, weather, loadWeather }
}
