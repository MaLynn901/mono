import { describe, expect, it } from 'vitest'
import { circleMarker, createTextPopupContent, latLng, map } from '@repo/map/leaflet'
import { Cartesian3 } from '@repo/map/cesium'
import { Map as MapTilerMap } from '@repo/map/maptiler'

describe('共用地圖入口', () => {
  it('將 popup 的不可信內容顯示為純文字，不建立 HTML 元素', () => {
    const input = '<img src=x onerror=alert(1)>'
    const content = createTextPopupContent(input)
    expect(content.textContent).toBe(input)
    expect(content.querySelector('img')).toBeNull()
    expect(createTextPopupContent('台北').textContent).toBe('台北')
  })

  it('Leaflet popup 在實際顯示時保留不可信文字而不解析標籤', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const leafletMap = map(container).setView([25.033, 121.5654], 13)
    try {
      const input = '<img src=x onerror=alert(1)><svg onload=alert(2)>'
      const marker = circleMarker([25.033, 121.5654]).addTo(leafletMap)
      marker.bindPopup(createTextPopupContent(input)).openPopup()
      const popupContent = container.querySelector('.leaflet-popup-content')
      expect(popupContent?.textContent).toBe(input)
      expect(popupContent?.querySelector('img, svg')).toBeNull()
      marker.setPopupContent(createTextPopupContent('台北'))
      expect(popupContent?.textContent).toBe('台北')
    } finally {
      leafletMap.remove()
      container.remove()
    }
  })

  it('提供 Leaflet 座標 API', () => {
    const location = latLng(25.033, 121.5654)
    expect(location.lat).toBe(25.033)
    expect(location.lng).toBe(121.5654)
  })

  it('提供 Cesium 座標 API', () => {
    const position = Cartesian3.fromDegrees(121.5654, 25.033)
    expect(Number.isFinite(position.x)).toBe(true)
    expect(Cartesian3.magnitude(position)).toBeGreaterThan(6_000_000)
  })

  it('提供 MapTiler 地圖建構函式', () => {
    expect(MapTilerMap).toBeTypeOf('function')
  })
})
