/**
 * 店铺封面图
 * 数据里带 img 字段的优先用（云端/本地都有），没有再按分类兜底
 * 全部本地资源，不依赖网络域名白名单，真机断网不裂图
 */
import { DISH_MAP } from '../common/foods.js'

const CAT_SLUG = {
	食堂: 'canteen',
	川菜: 'sichuan',
	面食: 'noodle',
	小吃: 'snack',
	快餐: 'fastfood',
	烧烤: 'bbq',
	饮品: 'drink',
	甜点: 'dessert'
}

const CAT_COUNT = {
	canteen: 3,
	sichuan: 3,
	noodle: 3,
	snack: 3,
	fastfood: 3,
	bbq: 3,
	drink: 3,
	dessert: 3
}

function stableHash(str) {
	let h = 0
	const s = String(str || '')
	for (let i = 0; i < s.length; i++) {
		h = (h * 31 + s.charCodeAt(i)) % 100003
	}
	return h
}

export function foodCover(item) {
	if (!item) return '/static/dishes/chaocai.jpg'
	// 1) 数据自带的图片
	if (item.img) return item.img
	// 2) 本地种子数据按 _id 映射
	const slot = DISH_MAP[item._id]
	if (slot) return `/static/dishes/${slot}.jpg`
	// 3) 兜底：按分类
	const slug = CAT_SLUG[item.cat] || 'canteen'
	const n = CAT_COUNT[slug] || 3
	const idx = (stableHash(item._id || item.name) % n) + 1
	return `/static/foods/${slug}-${idx}.jpg`
}
