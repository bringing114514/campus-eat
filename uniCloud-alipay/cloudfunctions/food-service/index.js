'use strict'

/**
 * food-service 云函数
 * 职责：店铺列表 / 详情 / 收藏增删查 / 种子数据初始化
 */

const COLL_FOODS = 'foods'
const COLL_FAV = 'favorites'
const COLL_USERS = 'users'

function ok(data, msg = 'ok') {
	return { code: 0, msg, data }
}
function fail(code, msg) {
	return { code, msg, data: null }
}

function parseToken(token) {
	try {
		const [userId, expireAt] = Buffer.from(String(token || ''), 'base64').toString('utf8').split('|')
		if (!userId || Number(expireAt) < Date.now()) return null
		return userId
	} catch (e) {
		return null
	}
}

exports.main = async (event) => {
	const db = uniCloud.database()
	const dbCmd = db.command
	const foods = db.collection(COLL_FOODS)
	const favs = db.collection(COLL_FAV)
	const { action } = event || {}

	try {
		// ---------------- 列表（查） ----------------
		if (action === 'list' || !action) {
			const { cat, meal, keyword, sort = 'hot', page = 1, size = 20 } = event
			const where = {}
			if (cat && cat !== 'all') where.cat = cat
			if (meal) where.meals = dbCmd.in([meal])
			if (keyword) {
				where.name = new RegExp(String(keyword).trim(), 'i')
			}

			let query = foods.where(where)
			if (sort === 'distance') query = query.orderBy('distance', 'asc')
			else if (sort === 'rating') query = query.orderBy('rating', 'desc')
			else query = query.orderBy('hot', 'desc').orderBy('rating', 'desc')

			const total = await foods.where(where).count()
			const res = await query.skip((page - 1) * size).limit(size).get()

			return ok({ list: res.data, total: total.total, page, size })
		}

		// ---------------- 详情 ----------------
		if (action === 'detail') {
			const { id } = event
			if (!id) return fail(2001, '缺少店铺 id')
			const found = await foods.doc(id).get()
			const item = found.data && found.data[0]
			if (!item) return fail(2002, '店铺不存在')
			return ok(item)
		}

		// ---------------- 收藏：我的列表（查） ----------------
		const userId = parseToken(event.token)

		if (action === 'favList') {
			if (!userId) return fail(1101, '登录已过期，请重新登录')
			const res = await favs.where({ userId }).orderBy('createdAt', 'desc').get()
			const ids = res.data.map((it) => it.foodId)
			if (!ids.length) return ok([])
			const foodRes = await foods.where({ _id: dbCmd.in(ids) }).get()
			return ok(foodRes.data)
		}

		// ---------------- 收藏：切换（增 / 删） ----------------
		if (action === 'favToggle') {
			if (!userId) return fail(1101, '登录已过期，请重新登录')
			const { foodId } = event
			if (!foodId) return fail(2003, '缺少店铺 id')

			const exist = await favs.where({ userId, foodId }).limit(1).get()
			if (exist.data.length) {
				await favs.doc(exist.data[0]._id).remove()
				return ok({ faved: false }, '已取消收藏')
			}
			await favs.add({ userId, foodId, createdAt: Date.now() })
			return ok({ faved: true }, '已收藏')
		}

		// ---------------- 我的收藏数量（个人中心统计用） ----------------
		if (action === 'favCount') {
			if (!userId) return fail(1101, '登录已过期，请重新登录')
			const res = await favs.where({ userId }).count()
			return ok({ count: res.total })
		}

		// ---------------- 种子数据初始化（一次性，仅开发期用） ----------------
		if (action === 'initData') {
			const { items } = event
			if (!Array.isArray(items) || !items.length) return fail(2004, '没有要写入的数据')

			const old = await foods.count()
			if (old.total > 0 && !event.force) {
				return fail(2005, `foods 集合已有 ${old.total} 条，如需覆盖请传 force: true`)
			}
			if (event.force) {
				const all = await foods.limit(1000).get()
				for (const doc of all.data) {
					await foods.doc(doc._id).remove()
				}
			}

			let added = 0
			for (const it of items) {
				const { _id, ...rest } = it
				await foods.add(rest)
				added++
			}
			return ok({ added }, `已写入 ${added} 条`)
		}

		return fail(2404, `未知 action: ${action}`)
	} catch (e) {
		console.error('[food-service] error', e)
		return fail(2500, e.message || '服务器开小差了')
	}
}
