import { ref } from 'vue'
import { foodApi } from '../api/cloud.js'
import { FOODS } from '../common/foods.js'

/**
 * 店铺数据源：优先 uniCloud，失败自动用本地种子数据兜底
 * 页面只认 list / loading / source，不关心背后是云还是本地
 */
export function useFoodList() {
	const list = ref(FOODS)
	const loading = ref(false)
	const source = ref('local') // local | cloud

	async function loadAll() {
		loading.value = true
		try {
			const res = await foodApi.list({ size: 50, sort: 'hot' })
			if (res && res.code === 0 && res.data && res.data.list && res.data.list.length) {
				list.value = res.data.list
				source.value = 'cloud'
			}
		} catch (e) {
			console.warn('[useFoodList] 云端加载失败，使用本地数据', e)
		} finally {
			loading.value = false
		}
		return list.value
	}

	return { list, loading, source, loadAll }
}
