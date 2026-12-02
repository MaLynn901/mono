import { describe, expect, it } from 'vitest'
import { latLng } from '@repo/map/leaflet'
import { Cartesian3 } from '@repo/map/cesium'
import { Map as MapTilerMap } from '@repo/map/maptiler'

describe('共用地圖入口', () => {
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
