export * from 'leaflet'

/** 建立安全顯示純文字的 popup 內容，避免 Leaflet 將字串解析為 HTML。 */
export function createTextPopupContent(text: string): HTMLElement {
  const element = document.createElement('span')
  element.textContent = text
  return element
}
