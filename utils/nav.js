/**
 * 打开地图导航
 * 用的是微信原生 openLocation（不需要任何第三方地图 API / key）
 * 模拟器或未装地图应用时会失败，这里降级为"复制地址"，保证演示不卡住
 */
export function openInMap({ latitude, longitude, name, address }) {
	if (typeof latitude !== 'number' || typeof longitude !== 'number') {
		uni.showToast({ title: '这家店还没有坐标', icon: 'none' })
		return
	}

	uni.openLocation({
		latitude,
		longitude,
		name,
		address,
		scale: 18,
		success: () => {
			console.log('[nav] openLocation ok')
		},
		fail: (err) => {
			console.warn('[nav] openLocation fail', err)
			const text = `${name || ''} ${address || ''}`.trim()
			uni.setClipboardData({
				data: text,
				success: () => {
					uni.showModal({
						title: '地图应用没能打开',
						content: `地址已复制：${text}\n可以粘贴到手机地图里搜索。`,
						showCancel: false,
						confirmText: '知道了'
					})
				},
				fail: () => {
					uni.showModal({
						title: '地图应用没能打开',
						content: `这家店在：${text}`,
						showCancel: false
					})
				}
			})
		}
	})
}
