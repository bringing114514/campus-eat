/**
 * 决策引擎
 * 输入一张「条件表」+ 店铺列表，输出：
 *   1. 符合条件的候选（硬筛选）
 *   2. 每家店的匹配分（六维加权）
 *   3. 加权随机抽取（不是取最高分，保证"再摇一次"有意义）
 *   4. 一句话推荐理由（命中条件拼装）
 */
import { getCrowd } from '../utils/crowd.js'
import { SPICY_LABEL } from '../common/foods.js'

/** 预算档位上限（元） */
export const BUDGET_MAX = { b10: 10, b20: 20, b30: 30, b99: 999 }
/** 距离档位上限（米） */
export const DIST_MAX = { d5: 400, d10: 800, d15: 1300 }

export const BUDGET_OPTIONS = [
	{ value: 'any', label: '都行' },
	{ value: 'b10', label: '10 内' },
	{ value: 'b20', label: '10-20' },
	{ value: 'b30', label: '20-30' },
	{ value: 'b99', label: '30+' }
]
export const PEOPLE_OPTIONS = [
	{ value: 'any', label: '都行' },
	{ value: 'solo', label: '一个人' },
	{ value: 'duo', label: '两个人' },
	{ value: 'group', label: '拼饭' }
]
export const SPICY_OPTIONS = [
	{ value: 'any', label: '都行' },
	{ value: 's0', label: '不辣' },
	{ value: 's1', label: '微辣' },
	{ value: 's2', label: '中辣' },
	{ value: 's3', label: '特辣' }
]
export const CAT_OPTIONS = [
	{ value: 'any', label: '都行' },
	{ value: '饭类', label: '吃饭' },
	{ value: '面食', label: '吃面' },
	{ value: '小吃', label: '小吃' },
	{ value: '饮品', label: '喝点' }
]
export const DIST_OPTIONS = [
	{ value: 'any', label: '都行' },
	{ value: 'd5', label: '5 分钟' },
	{ value: 'd10', label: '10 分钟' },
	{ value: 'd15', label: '15 分钟' }
]

/** 空表：全部"都行" */
export function emptyCondition() {
	return {
		people: 'any',
		budget: 'any',
		spicy: 'any',
		cat: 'any',
		dist: 'any',
		noQueue: false
	}
}

/** 判断哪些维度真的被填了 */
function filledOf(cond) {
	return {
		people: cond.people !== 'any',
		price: cond.budget !== 'any',
		spicy: cond.spicy !== 'any',
		cat: cond.cat !== 'any',
		dist: cond.dist !== 'any',
		crowd: !!cond.noQueue
	}
}

/**
 * 权重：填了的维度按基础权重，没填的压到 20% 后再归一化
 * 效果：只填预算 → 预算权重从 25% 涨到约 55%
 */
function computeWeights(cond) {
	const base = { people: 0.15, price: 0.25, spicy: 0.2, cat: 0.2, dist: 0.1, crowd: 0.1 }
	const filled = filledOf(cond)
	const w = {}
	Object.keys(base).forEach((k) => {
		w[k] = filled[k] ? base[k] : base[k] * 0.2
	})
	const sum = Object.values(w).reduce((a, b) => a + b, 0) || 1
	Object.keys(w).forEach((k) => {
		w[k] = w[k] / sum
	})
	return w
}

/** 类别映射：「饭类」对应食堂/川菜/快餐/烧烤里能吃饱的 */
function catMatch(shop, want) {
	if (want === 'any') return 0.6
	if (want === '饭类') {
		return ['食堂', '快餐', '川菜', '烧烤'].includes(shop.cat) ? 1 : 0.3
	}
	if (want === '面食') return shop.cat === '面食' ? 1 : 0.3
	if (want === '小吃') return shop.cat === '小吃' ? 1 : 0.3
	if (want === '饮品') return ['饮品', '甜点'].includes(shop.cat) ? 1 : 0.2
	return 0.6
}

/** 人数匹配：一个人偏快餐面食且便宜，拼饭偏川菜烧烤 */
function peopleMatch(shop, want) {
	if (want === 'any') return 0.6
	if (want === 'solo') {
		let s = 0.5
		if (['快餐', '面食', '小吃', '食堂'].includes(shop.cat)) s = 1
		if (shop.price > 25) s -= 0.3
		return Math.max(0, Math.min(1, s))
	}
	if (want === 'duo') {
		return shop.price >= 10 && shop.price <= 30 ? 1 : 0.5
	}
	if (want === 'group') {
		let s = 0.4
		if (['川菜', '烧烤'].includes(shop.cat)) s = 1
		if (shop.price >= 20) s += 0.1
		return Math.max(0, Math.min(1, s))
	}
	return 0.6
}

/** 辣度匹配：完全一致 1，差一档 0.6，差两档 0.2，差三档 0 */
function spicyMatch(shop, want) {
	if (want === 'any') return 0.6
	const target = Number(String(want).slice(1))
	const diff = Math.abs((shop.spicy || 0) - target)
	return [1, 0.6, 0.2, 0][Math.min(diff, 3)]
}

/** 距离匹配：步行 3 分钟内满分，每多 1 分钟扣 15 分 */
function distMatch(shop) {
	const minutes = shop.distance / 1.3 / 60 // 约 1.3 m/s
	return Math.max(0, Math.min(1, 1 - Math.max(0, minutes - 3) * 0.15))
}

/** 预算匹配 */
function priceMatch(shop, cond) {
	if (cond.budget === 'any') return 0.6
	const max = BUDGET_MAX[cond.budget] || 999
	if (shop.price <= max) return 1
	// 超出后按超出比例扣分
	return Math.max(0, 1 - (shop.price - max) / Math.max(max, 10) / 2)
}

/** 排队匹配 */
function crowdMatch(shop) {
	const c = getCrowd(shop)
	return [1, 0.6, 0.1][c.level] || 0.5
}

/** 时段匹配：只影响排序，不上屏 */
function timeMatch(shop, now) {
	const h = now.getHours() + now.getMinutes() / 60
	let period = 'lunch'
	if (h >= 5 && h < 10) period = 'breakfast'
	else if (h >= 10 && h < 14) period = 'lunch'
	else if (h >= 14 && h < 20) period = 'dinner'
	else period = 'night'
	return (shop.meals || []).includes(period) ? 1 : 0.4
}

/**
 * 硬筛选：用户明确要求的维度直接排除
 * 「不想排队」做分级放宽：严格筛完剩不足 3 家时，放宽到"最多排一会儿"
 */
export function filterShops(shops, cond) {
	let pool = shops.filter((s) => {
		if (cond.budget !== 'any' && s.price > (BUDGET_MAX[cond.budget] || 999)) return false
		if (cond.dist !== 'any' && s.distance > (DIST_MAX[cond.dist] || 9999)) return false
		return true
	})

	if (cond.noQueue) {
		const strict = pool.filter((s) => getCrowd(s).level === 0)
		if (strict.length >= 3) pool = strict
		// 不足 3 家：保持原样，在结果里如实标注排队情况
	}
	return pool
}

/**
 * 打分：六维加权求和，0—100
 */
export function scoreShop(shop, cond, now = new Date()) {
	const w = computeWeights(cond)
	const parts = {
		people: peopleMatch(shop, cond.people) * w.people,
		price: priceMatch(shop, cond) * w.price,
		spicy: spicyMatch(shop, cond.spicy) * w.spicy,
		cat: catMatch(shop, cond.cat) * w.cat,
		dist: distMatch(shop) * w.dist,
		crowd: crowdMatch(shop) * w.crowd
	}
	const weighted = Object.values(parts).reduce((a, b) => a + b, 0)
	// 时段与评分做小幅修正，不改变主排序
	const timeBonus = timeMatch(shop, now) * 0.06
	const ratingBonus = ((shop.rating || 0) / 5) * 0.06
	const score = Math.round((weighted * 0.88 + timeBonus + ratingBonus) * 100)
	return { shop, score, parts }
}

/** 加权随机：分数越高概率越大，但不绝对 */
export function weightedPick(scored) {
	if (!scored.length) return null
	const weights = scored.map((x) => Math.pow(Math.max(1, x.score), 1.5))
	const total = weights.reduce((a, b) => a + b, 0)
	let r = Math.random() * total
	for (let i = 0; i < scored.length; i++) {
		r -= weights[i]
		if (r <= 0) return scored[i].shop
	}
	return scored[scored.length - 1].shop
}

/** 推荐理由：把命中的条件拼成一句话 */
export function reasonOf(shop, cond) {
	const minutes = Math.max(1, Math.round(shop.distance / 1.3 / 60))
	const parts = [`步行 ${minutes} 分钟`, `人均 ${shop.price} 元`]

	if (cond.spicy !== 'any') {
		const want = Number(String(cond.spicy).slice(1))
		if ((shop.spicy || 0) === want) parts.push(SPICY_LABEL[want])
		else parts.push(SPICY_LABEL[shop.spicy || 0])
	} else {
		parts.push(SPICY_LABEL[shop.spicy || 0])
	}

	const c = getCrowd(shop)
	parts.push(c.level === 0 ? '现在不挤' : c.short)

	if (cond.cat !== 'any') parts.push(cond.cat === '饮品' ? '能喝点' : cond.cat)

	return parts.join(' · ')
}

/**
 * 一次性算出结果集
 * @returns {{ all:Array, matched:Array, top:Array, relaxed:boolean }}
 */
export function decide(shops, cond, now = new Date()) {
	const matched = filterShops(shops, cond)
	const scored = matched.map((s) => scoreShop(s, cond, now)).sort((a, b) => b.score - a.score)
	const relaxed = cond.noQueue && matched.length > 0 && matched.some((s) => getCrowd(s).level > 0)
	return {
		matched,
		top: scored,
		relaxed
	}
}
