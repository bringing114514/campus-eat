'use strict'

/**
 * user-center 云函数
 * 职责：注册 / 登录 / 获取资料 / 修改资料 / 注销
 * 说明：密码只存 sha256(password + salt) 哈希，不落明文；
 *      所有数据库操作都在云函数内完成，schema permission 对外全关。
 */

const crypto = require('crypto')

const COLL_USERS = 'users'

function ok(data, msg = 'ok') {
	return { code: 0, msg, data }
}
function fail(code, msg) {
	return { code, msg, data: null }
}

function makeSalt() {
	return crypto.randomBytes(8).toString('hex')
}
function hashPwd(password, salt) {
	return crypto.createHash('sha256').update(String(password) + salt).digest('hex')
}

/** 极简 token：base64(userId|expireAt)，生产环境应换 JWT + 密钥校验 */
function makeToken(userId) {
	const expireAt = Date.now() + 7 * 24 * 3600 * 1000
	return Buffer.from(`${userId}|${expireAt}`).toString('base64')
}
function parseToken(token) {
	try {
		const [userId, expireAt] = Buffer.from(token, 'base64').toString('utf8').split('|')
		if (!userId || Number(expireAt) < Date.now()) return null
		return userId
	} catch (e) {
		return null
	}
}

function isPhone(v) {
	return /^1[3-9]\d{9}$/.test(String(v || ''))
}
function isStrongPwd(v) {
	const s = String(v || '')
	return s.length >= 6 && /[a-zA-Z]/.test(s) && /\d/.test(s)
}

exports.main = async (event) => {
	const db = uniCloud.database()
	const users = db.collection(COLL_USERS)
	const { action } = event || {}

	try {
		// ---------------- 注册 ----------------
		if (action === 'register') {
			const { phone, password, nickname } = event
			if (!isPhone(phone)) return fail(1001, '手机号格式不正确')
			if (!isStrongPwd(password)) return fail(1002, '密码至少 6 位且包含字母和数字')
			if (!nickname || String(nickname).trim().length < 2) return fail(1003, '昵称至少 2 个字')

			const exist = await users.where({ phone }).count()
			if (exist.total > 0) return fail(1004, '该手机号已注册')

			const salt = makeSalt()
			const res = await users.add({
				phone,
				password: hashPwd(password, salt),
				salt,
				nickname: String(nickname).trim(),
				avatar: '',
				createdAt: Date.now(),
				updatedAt: Date.now()
			})
			const userId = res.id
			return ok(
				{
					token: makeToken(userId),
					user: { _id: userId, phone, nickname: String(nickname).trim(), avatar: '' }
				},
				'注册成功'
			)
		}

		// ---------------- 登录 ----------------
		if (action === 'login') {
			const { phone, password } = event
			if (!isPhone(phone)) return fail(1001, '手机号格式不正确')
			if (!password) return fail(1005, '请输入密码')

			const found = await users.where({ phone }).limit(1).get()
			if (!found.data.length) return fail(1006, '该手机号还没注册')
			const u = found.data[0]
			if (hashPwd(password, u.salt) !== u.password) return fail(1007, '手机号或密码不对')

			await users.doc(u._id).update({ updatedAt: Date.now() })
			return ok(
				{
					token: makeToken(u._id),
					user: { _id: u._id, phone: u.phone, nickname: u.nickname, avatar: u.avatar || '' }
				},
				'登录成功'
			)
		}

		// ------------ 以下需要 token ------------
		const token = event.token
		const userId = token ? parseToken(token) : null
		if (!userId) return fail(1101, '登录已过期，请重新登录')

		// ---------------- 获取资料 ----------------
		if (action === 'getProfile') {
			const found = await users.doc(userId).get()
			const u = found.data && found.data[0]
			if (!u) return fail(1008, '用户不存在')
			return ok({ _id: u._id, phone: u.phone, nickname: u.nickname, avatar: u.avatar || '' })
		}

		// ---------------- 修改资料（改） ----------------
		if (action === 'updateProfile') {
			const patch = {}
			if (event.nickname !== undefined) {
				const n = String(event.nickname).trim()
				if (n.length < 2 || n.length > 12) return fail(1003, '昵称需 2-12 个字')
				patch.nickname = n
			}
			if (event.avatar !== undefined) patch.avatar = String(event.avatar)
			if (!Object.keys(patch).length) return fail(1009, '没有要修改的内容')
			patch.updatedAt = Date.now()
			await users.doc(userId).update(patch)
			const found = await users.doc(userId).get()
			const u = found.data && found.data[0]
			return ok({ _id: u._id, phone: u.phone, nickname: u.nickname, avatar: u.avatar || '' }, '已保存')
		}

		// ---------------- 注销（删） ----------------
		if (action === 'removeAccount') {
			await db.collection('favorites').where({ userId }).remove()
			await users.doc(userId).remove()
			return ok(null, '账号已注销')
		}

		return fail(1404, `未知 action: ${action}`)
	} catch (e) {
		console.error('[user-center] error', e)
		return fail(1500, e.message || '服务器开小差了')
	}
}
