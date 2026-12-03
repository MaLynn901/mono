import { useEffect, useRef, useState } from 'react'
import '@repo/map/leaflet.css'
import '@repo/map/maptiler.css'
import '@repo/map/cesium.css'

type MapMode = 'leaflet' | 'maptiler' | 'cesium'
type ActiveMap = { mode: MapMode, apiKey?: string }

function MapCanvas({ active }: { active: ActiveMap }) {
  const ref = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('正在載入地圖…')
  useEffect(() => {
    let disposed = false
    let destroy: (() => void) | undefined
    async function start() {
      try {
        if (active.mode === 'leaflet') {
          const L = await import('@repo/map/leaflet')
          if (disposed || !ref.current) return
          const map = L.map(ref.current).setView([25.033, 121.5654], 12)
          destroy = () => map.remove()
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map)
          L.circleMarker([25.033, 121.5654], { radius: 8, color: '#5551db' }).addTo(map).bindPopup(L.createTextPopupContent('台北'))
        } else if (active.mode === 'maptiler') {
          await import('@repo/map/maptiler/vite-worker')
          const sdk = await import('@repo/map/maptiler')
          if (disposed || !ref.current) return
          sdk.config.apiKey = active.apiKey ?? ''
          const map = new sdk.Map({ container: ref.current, center: [121.5654, 25.033], zoom: 12 })
          destroy = () => map.remove()
          map.on('error', () => { if (!disposed) setMessage('MapTiler 載入失敗，請檢查 API key 或網路。') })
        } else {
          const Cesium = await import('@repo/map/cesium')
          const imagery = active.apiKey
            ? await Cesium.IonImageryProvider.fromAssetId(2, { accessToken: active.apiKey })
            : undefined
          if (disposed || !ref.current) return
          const viewer = new Cesium.Viewer(ref.current, { baseLayer: imagery ? new Cesium.ImageryLayer(imagery) : false, baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false, navigationHelpButton: false, timeline: false, animation: false, fullscreenButton: false })
          destroy = () => viewer.destroy()
          imagery?.errorEvent.addEventListener(() => { if (!disposed) setMessage('Cesium ion 圖資載入失敗，請檢查 token 權限或網路。') })
          viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#bbcbd0')
          viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(121.5654, 25.033, 12000000) })
        }
        if (!disposed) setMessage('')
      } catch {
        if (!disposed) setMessage(active.mode === 'cesium' && active.apiKey ? 'Cesium ion 圖資載入失敗，請檢查 token、資源權限或網路。' : '地圖無法載入，請確認瀏覽器、網路或相關設定。')
      }
    }
    void start()
    return () => { disposed = true; destroy?.() }
  }, [active])
  return <><div className="map-canvas" ref={ref} aria-label={`${active.mode} 地圖`} />{message && <p className="hint" role="status">{message}</p>}</>
}

export function Maps() {
  const [mode, setMode] = useState<MapMode>('leaflet')
  const [key, setKey] = useState('')
  const [cesiumToken, setCesiumToken] = useState('')
  const [active, setActive] = useState<ActiveMap | null>(null)
  const [notice, setNotice] = useState('')
  function show() {
    if (mode === 'maptiler' && !key.trim()) { setNotice('請先輸入 MapTiler API key。'); return }
    setNotice('')
    setActive({ mode, apiKey: mode === 'maptiler' ? key.trim() : mode === 'cesium' ? cesiumToken.trim() || undefined : undefined })
  }
  return <section id="maps" className="section map-section"><div className="section-heading"><div><p className="eyebrow">03 / MAPPING</p><h2>換個角度看世界</h2></div><p>從 2D 地圖到 3D 地球，<br />選擇你的探索方式。</p></div>
    <div className="map-panel"><div className="map-copy"><div className="tags"><span>LEAFLET</span><span>MAPTILER</span><span>CESIUM</span></div><h3>選擇地圖引擎</h3><p>三種地圖工具，各自擅長不同的視角與資料呈現。</p>
      <div className="map-options" role="group" aria-label="地圖引擎">
        {([['leaflet', 'Leaflet', '輕巧的 2D 地圖'], ['maptiler', 'MapTiler', '向量地圖與樣式'], ['cesium', 'Cesium', '互動式 3D 地球']] as const).map(([value, title, sub]) => <button key={value} className={mode === value ? 'map-option active' : 'map-option'} aria-pressed={mode === value} onClick={() => setMode(value)}><span className="radio-dot" /><span><strong>{title}</strong><small>{sub}</small></span><span className="option-arrow">↗</span></button>)}
      </div>
      {mode === 'maptiler' && <><label htmlFor="maptiler-key">MapTiler API key</label><input id="maptiler-key" type="password" autoComplete="off" value={key} onChange={(event) => setKey(event.target.value)} placeholder="輸入瀏覽器用 API key" /><p className="hint">金鑰僅用於本次頁面操作，不會儲存；請在供應商設定來源限制。</p></>}
      {mode === 'cesium' && <><label htmlFor="cesium-token">Cesium ion access token（選填）</label><input id="cesium-token" type="password" autoComplete="off" value={cesiumToken} onChange={(event) => setCesiumToken(event.target.value)} placeholder="輸入 Cesium ion access token" /><p className="hint">輸入 token 可載入 Cesium ion 衛星底圖；留空則顯示純色地球。token 不會儲存，請設定資源及網址限制。</p></>}
      <div className="actions"><button className="primary" onClick={show}>載入地圖 ↗</button>{active && <button className="text-button" onClick={() => setActive(null)}>關閉地圖</button>}</div>
      {notice && <p className="hint" role="status">{notice}</p>}
      <p className="map-footnote">載入地圖時可能連接外部地圖服務；Cesium 未輸入 token 時顯示不含底圖的地球。</p>
    </div><div className="map-stage">{active ? <MapCanvas key={`${active.mode}:${active.apiKey ?? ''}`} active={active} /> : <div className="map-placeholder"><span className="map-grid" /><span className="map-pin">✳</span><span>READY TO EXPLORE</span><p>選擇引擎後載入地圖</p></div>}</div></div>
  </section>
}
