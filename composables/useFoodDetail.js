import { ref } from 'vue'
import { foodApi } from '../api/cloud.js'
import { getFoodById } from '../common/foods.js'

/**
 * 单店详情：先查本地（秒开），本地没有再用云端 ID 查
 * 云端 ID 与本地种子 ID 不同，两条路各自独立
 */
export function useFoodDetail() {
	const food = ref(null)
	const source = ref('local')
	const loading = ref(false)

	async function load(id) {
		if (!id) return null
		const local = getFoodById(id)
		if (local) {
			food.value = local
			source.value = 'local'
			return local
		}
		loading.value = true
		try {
			const res = await foodApi.detail(id)
			if (res && res.code === 0 && res.data) {
				food.value = res.data
				source.value = 'cloud'
			}
		} catch (e) {
			console.warn('[useFoodDetail] 云端查询失败', e)
		} finally {
			loading.value = false
		}
		return food.value
	}

	return { food, source, loading, load }
}
