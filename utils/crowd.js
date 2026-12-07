/**
 * 食堂拥堵状态
 * 规则：按当前时段的用餐高峰曲线 + 店铺热度决定
 * 不接实时数据（没有数据源），但用稳定哈希保证同一家店状态不会每次刷新乱跳
 */

function hash(str) {
	let h = 0
	const s = String(str || '')
	for (let i = 0; i < s.length; i++) h = (h * 37 + s.charCodeAt(i)) % 9973
	return h
}

/**
 * @returns {{level:0|1|2, text:string, color:string, short:string}}
 * level: 0 畅通 / 1 要排队 / 2 爆满
 */
export function getCrowd(item, now = new Date()) {
	const t = now.getHours() + now.getMinutes() / 60

	// 校园用餐高峰曲线
	let base = 0
	if (t >= 11.4 && t < 12.9) base = 2 // 午餐主高峰
	else if (t >= 17.4 && t < 18.9) base = 2 // 晚餐主高峰
	else if (t >= 10.9 && t < 11.4) base = 1 // 午餐前奏
	else if (t >= 12.9 && t < 13.6) base = 1 // 午餐尾声
	else if (t >= 16.9 && t < 17.4) base = 1
	else if (t >= 18.9 && t < 19.8) base = 1
	else if (t >= 6.4 && t < 7.4) base = 1 // 早餐小高峰
	else base = 0

	// 店铺热度：热门的更容易挤
	const hot = item && item.hot ? 1 : 0
	const shift = hash(item && item._id) % 4 === 0 ? 1 : 0

	let level = base
	if (base > 0 && (hot || shift)) level = Math.min(2, base + (hot && shift ? 0 : 0))
	if (base === 2 && !hot) level = 1 // 不热门的店高峰期不会爆满
	if (base === 0 && hot && t >= 19.8) level = 1 // 热门店夜宵还开着的

	const map = {
		0: { level: 0, text: '现在不挤', short: '畅通', color: '#2D6A4F' },
		1: { level: 1, text: '要排一会儿', short: '排队', color: '#B7791F' },
		2: { level: 2, text: '人很多', short: '爆满', color: '#C53030' }
	}
	return map[level]
}
