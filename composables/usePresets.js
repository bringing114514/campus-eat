import { ref } from 'vue'

const KEY = 'campus_eat_presets'
const MAX = 5

/** 模块级单例，保证多页面读到同一份 */
const presets = ref(uni.getStorageSync(KEY) || [])

function persist() {
	uni.setStorageSync(KEY, presets.value)
}

/**
 * 饭单存档（像游戏存档）
 * 存的是「一张条件表」+ 名字，最多 5 套
 */
export function usePresets() {
	function save(name, cond) {
		const item = {
			id: `p_${Date.now()}`,
			name: (name || '').trim() || `饭单 ${presets.value.length + 1}`,
			cond: { ...cond },
			createdAt: Date.now()
		}
		presets.value = [item, ...presets.value].slice(0, MAX)
		persist()
		return item
	}

	function remove(id) {
		presets.value = presets.value.filter((p) => p.id !== id)
		persist()
	}

	function rename(id, name) {
		const p = presets.value.find((x) => x.id === id)
		if (p) {
			p.name = name
			persist()
		}
	}

	function syncFromStorage() {
		presets.value = uni.getStorageSync(KEY) || []
	}

	/** 把条件表压成一句摘要，用于 chip 上显示 */
	function summary(cond) {
		const parts = []
		const map = {
			people: { solo: '一个人', duo: '两个人', group: '拼饭' },
			budget: { b10: '10内', b20: '10-20', b30: '20-30', b99: '30+' },
			spicy: { s0: '不辣', s1: '微辣', s2: '中辣', s3: '特辣' },
			cat: { 饭类: '吃饭', 面食: '吃面', 小吃: '小吃', 饮品: '喝点' },
			dist: { d5: '5分钟', d10: '10分钟', d15: '15分钟' }
		}
		Object.keys(map).forEach((k) => {
			const v = cond[k]
			if (v && v !== 'any' && map[k][v]) parts.push(map[k][v])
		})
		if (cond.noQueue) parts.push('不排队')
		return parts.length ? parts.join(' · ') : '全部条件'
	}

	return { presets, save, remove, rename, syncFromStorage, summary }
}
