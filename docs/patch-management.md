# 漏洞修補管理

負責人為 @MaLynn901。以下是發現後的處理目標，依台北時間的日曆日計算；不是對實際風險或法規時限的保證。外部曝險、已知利用、敏感資料或缺乏緩解時應提高優先級。

| 優先級 | 例子 | 初步評估與指派 | 修補或完成緩解目標 |
| --- | --- | --- | --- |
| P0 | Critical、正在被利用或重大外部曝險 | 1 日內 | 3 日內 |
| P1 | High 或高曝險 | 2 日內 | 7 日內 |
| P2 | Moderate，無升級因素 | 7 日內 | 30 日內 |
| P3 | Low／Info，無升級因素 | 14 日內 | 90 日內 |

建立適合公開的漏洞追蹤 Issue，記錄公告、受影響版本與依賴路徑、實際曝險、優先級、負責人、期限和狀態。未公開漏洞、憑證、個資及可利用細節不可寫進公開 Issue，改用適當私人管道。

無修補版或無法如期修補時，記錄緩解措施、剩餘風險、原因、核准人、到期日及下次檢視日；由專案負責人 @MaLynn901 核准例外並至少每週重新檢視。發現可用修補版或曝險變化時提前重評；不因接受例外而把漏洞視為已修補。

修補經 PR 審查，核對鎖檔、測試、ESLint、型別、建置和安全檢查；變更 package.json 時依 `code/AGENTS.md` 重新執行 pnpm audit 並更新 `package.md`，將版本與實測結果寫入 `package-changelog.md`。各掃描來源不同，記錄實際使用的工具、日期及結果，不能用某工具零漏洞推論其他工具也清除。

合併後確認 main CI 及相關重掃；部署時記錄實際部署環境、版本或 commit、時間、功能與安全驗證，以及回滾方式和結果。若尚無部署或沒有實際執行，明確記錄「未部署」或「未驗證」，不推定成功。完成前確認緩解或修補實際存在；PR 建立或 CI 通過本身不代表已部署。

## 已知待追蹤項目（2026-12-08）

以下保留既有 Snyk Medium 結果，負責人均為 @MaLynn901，下次檢視日期為 2026-12-15；此為追蹤日期，不代表已核准延期。對照目前用途重新評估實際曝險及 P2 目標期限，若需例外，依上述流程記錄核准與到期日。

| 項目 | 上游狀態及處理 |
| --- | --- |
| [picomatch](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693) | Snyk 公告顯示修正已進入上游但尚未發版；本專案已回補與測試，版本號不變，持續追蹤正式版及重查。 |
| [Leaflet](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276) | Snyk 公告列無修補版；既有純文字 helper 緩解受控呼叫路徑。其他 HTML 用法仍須審查，[上游討論](https://github.com/Leaflet/Leaflet/issues/10214)包含維護者觀點。 |
| [protobufjs](https://security.snyk.io/vuln/SNYK-JS-PROTOBUFJS-23786811) | Snyk 公告列無修補版；避免載入不可信 JSON descriptor，檢查 Cesium 的實際使用路徑並追蹤修補。 |

## 三項漏洞風險盤點（2026-12-08，台北時間）

本次依 main 提交 `329ee4caffb7405348b3df2c0eef5e50d29aa3a8`、`code/pnpm-lock.yaml`（SHA-256：`ef6be8ca83ddd6cfdb89a7359f84505db1025bf26175f0566ef5d60692a046d1`）、現有程式碼與下列公告做靜態盤點；當時 lockfile 與提交一致。這不是部署環境盤點或新的 Snyk 掃描，實際部署版本、外部資料來源及可利用性尚未確認。以下 P2 是依現有 Medium 公告及目前證據提出的**暫定優先級**；若確認可由外部不可信輸入觸發、發生利用或影響擴大，應立即重新評估並提高優先級。

| 項目及公告 | 版本與路徑 | 暫定優先級／負責人 | 處理或有效緩解目標 | 下次檢視 |
| --- | --- | --- | --- | --- |
| [picomatch：SNYK-JS-PICOMATCH-23050693](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693) | 2.3.2：Jest → jest-haste-map → anymatch → picomatch；4.0.7：Jest、Vite／Vitest 等工具的傳遞依賴 | P2／@MaLynn901 | 2027-01-02；依 2026-12-03 既有發現紀錄起算 30 日 | 2026-12-15 |
| [Leaflet：SNYK-JS-LEAFLET-16427276](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276) | 1.9.4：`@repo/map` → leaflet；web 引用 map 套件 | P2／@MaLynn901 | 2027-01-02；依 2026-12-03 既有發現紀錄起算 30 日 | 2026-12-15 |
| [protobufjs：SNYK-JS-PROTOBUFJS-23786811](https://security.snyk.io/vuln/SNYK-JS-PROTOBUFJS-23786811) | 8.8.1：`@repo/map` → cesium 1.148.1 → protobufjs；亦經 `@cesium/engine` 26.7.0 引入 | P2／@MaLynn901 | 2027-01-07；依 2026-12-08 既有發現紀錄起算 30 日 | 2026-12-15 |

以上日期是處理或完成有效緩解的目標，不是保證上游會發布修補版。若確認首次發現日期早於紀錄，應相應提前期限；若無法達標，依例外流程記錄原因、緩解、剩餘風險、負責人核准、到期日及下次檢視日期。**目前沒有記錄任何已核准的風險接受或延期。**

### picomatch

公告描述攻擊者控制含換行字元的檔案名稱等輸入，可能繞過使用 `**` 的排除規則。此專案的 lockfile 將兩版本透過 `patchedDependencies` 指向本地補丁；補丁修改一般與 fast path 的 globstar，且既有 [測試](../code/tests/jest/picomatch-security.test.ts)涵蓋換行與一般比對。本次靜態搜尋未發現應用程式直接呼叫 picomatch 作為安全排除規則，但工具鏈、其他輸入來源及部署環境未完整追蹤，不能排除間接使用；本地回補不代表所有可利用路徑已驗證。

截至本次公告查閱，上游修正已進入原始碼但尚未發布正式修補版。繼續保留補丁，檢查外部可控檔名與 glob 排除是否被用作安全邊界；正式版本發布後，確認兩個主版本均有適用修補，評估父套件範圍、升級並重新測試後才移除對應補丁。Snyk 可能仍因版本號不變而回報。

### Leaflet

專案的 web 地圖範例只將固定文字透過 `createTextPopupContent` 建立的 `textContent` 節點傳給 popup；[map 測試](../code/packages/map/tests/map.test.ts)涵蓋惡意標籤作為文字顯示。但 `@repo/map/leaflet` 仍匯出 Leaflet 原始 API，其他消費者若傳入未清理的不可信 HTML 字串，仍可能發生 XSS；本次未盤點外部消費者或部署內容。

Snyk 公告列無修補版本；[Leaflet 維護者](https://github.com/Leaflet/Leaflet/issues/10214)認為字串是刻意支援的 HTML 介面，不計畫加入內建清理。對純文字使用 helper／`textContent`；確需顯示 HTML 時使用適當的可信清理機制，並檢查 popup、tooltip 等其他 HTML 入口。持續檢視呼叫端與上游聲明，不依賴等待 Leaflet 發版作為唯一措施。

### protobufjs

公告的觸發條件是以不可信 JSON descriptor 呼叫 `Root.fromJSON()`，造成產生的程式碼出現無效語法並使相關操作失敗。專案自有程式碼未搜尋到 `fromJSON` 呼叫；目前 Cesium 範例只建立 Viewer、選用 ion 圖資並設定鏡頭。已安裝的 Cesium engine 原始碼中可見 Google Earth Enterprise 模組載入 protobufjs 的 minimal 版本，尚未確認它會處理受影響的 JSON descriptor，或所有第三方路徑皆不可觸發。因此目前是**未確認可利用性**，不是證明無風險。

Snyk 公告列無修補版本，無法據此提出已知安全版。避免直接載入不可信 JSON descriptor；在接入自訂 Cesium／Google Earth Enterprise 資料或其他 protobuf 功能前，檢視資料來源與完整呼叫鏈，並追蹤 protobufjs 及 Cesium 上游可用修補。若上游發版，先確認 Cesium 相依範圍與相容性，再升級並重查。

三項均由 @MaLynn901 於 2026-12-15 前複查上游公告、資料來源與緩解證據，並在風險或期限改變時更新本表及必要的漏洞追蹤紀錄。修補或緩解完成後，記錄測試、main CI、實際部署版本與部署後驗證；尚未部署時明確註明。

`package.md` 保存查核與當前安全狀態；`package-changelog.md` 保存實際更新與修補歷史；此文件定義管理流程，不代替漏洞專屬追蹤紀錄。
