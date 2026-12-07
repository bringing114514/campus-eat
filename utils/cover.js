/**
 * 店铺封面图：按分类映射到本地素材，用 id 做稳定哈希保证同一家店每次都是同一张图
 * 全部本地资源，不依赖网络域名配置，真机/断网都不会裂图
 */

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

/** 每类实际可用的图片张数 */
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
	if (!item) return '/static/foods/canteen-1.jpg'
	if (item.img) return item.img
	const slug = CAT_SLUG[item.cat] || 'canteen'
	const n = CAT_COUNT[slug] || 3
	const idx = (stableHash(item._id || item.name) % n) + 1
	return `/static/foods/${slug}-${idx}.jpg`
}
