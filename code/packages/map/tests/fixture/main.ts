import '@repo/map/leaflet.css'
import '@repo/map/maptiler.css'
import '@repo/map/maptiler/vite-worker'
import '@repo/map/cesium.css'
import { latLng } from '@repo/map/leaflet'
import { Cartesian3 } from '@repo/map/cesium'
import { Map } from '@repo/map/maptiler'

console.log(latLng(25, 121), Cartesian3.fromDegrees(121, 25), Map)
