# 持續整合

GitHub Actions 工作流程位於 `mono/.github/workflows/ci.yml`，以 `mono` 作為 Git 倉庫根目錄。推送任何分支、建立或更新 pull request 時會執行；也可在 GitHub Actions 頁面手動執行。

工作流程使用 Node.js 24.22.2、pnpm 9.6.0，以及 `code/pnpm-lock.yaml` 安裝鎖定的相依套件，接著執行 `pnpm test`、`pnpm test:jest`、Playwright 瀏覽器測試、`pnpm lint`、`pnpm typecheck` 和 `pnpm build`。任一步失敗都會令工作流程失敗。

## pnpm 依賴安全查核

獨立的 `pnpm dependency audit` 工作在 push、pull request 及手動執行時，於 `code` 執行 `pnpm audit --json`，以 lockfile 查核 workspace 的直接與傳遞依賴，包含開發依賴；使用設定的 npm registry 漏洞資料，與 Snyk 資料庫不同。執行結果在工作日誌中：Moderate 顯示 GitHub 警戒且不阻擋，High／Critical 使工作失敗；網路、registry、執行失敗或結果格式異常亦使工作失敗並與漏洞結果區分。Info／Low 不阻擋，但仍應評估。工作會先測試結果處理邏輯。

本機可在 `code` 執行 `pnpm audit --json`；此檢查不自動修改文件。`package.json` 變更仍須依 `code/AGENTS.md` 查核並更新 `docs/package.md`。工作失敗不等同於發現漏洞：應先看結束狀態、輸出及網路錯誤。`pnpm dependency audit` 已設為 main 分支保護的必要檢查。

本機可在 `code` 目錄執行相同的指令；首次使用 Playwright 前需執行 `pnpm exec playwright install chromium`，接著執行 `pnpm test:e2e`。只有將 `mono` 作為 Git 倉庫根目錄並推送到啟用 Actions 的 GitHub 倉庫後，GitHub 才會執行此工作流程；若倉庫根目錄不同，需將 `.github/workflows` 放到實際根目錄並調整 `code` 路徑。這個流程不會修改套件安全報告。

`main` 受到分支保護：變更需透過 pull request，並通過「Tests, lint, types and build」及「pnpm dependency audit」檢查，且分支須與 `main` 保持最新。保護規則同樣適用於管理員。Snyk 相關必要檢查暫停期間不適用，恢復時須重新設定。

## Snyk 暫停與恢復

依使用者決定，GitHub Actions 的 Snyk 依賴與 Snyk Code 工作暫時移除，預計 2027-01-03（台北時間）確認 Snyk 額度及整合狀態後再恢復，並非自動保證當日額度重置。暫停期間 CI 不提供 Snyk 套件或原始碼掃描；GitHub 整合與既有 secret 保留。Snyk 上 mono 的 10 個匯入專案各以 Custom Disabled 暫停 PR 測試；map 專案的定期測試頁面顯示因額度用盡暫停至 2027-01-03。恢復時要逐一將這些專案的 PR 測試設回繼承整合設定，並確認定期測試已恢復；歷史檢查錯誤不會因此自動改為成功。以下保留原設定供恢復參考，工作流程可以從本次暫停前的 Git 歷史還原。

恢復時先確認額度、公開倉庫辨識及安全設定，透過 PR 恢復兩項工作並確認掃描與原本測試通過，最後將 `Snyk dependency scan`、`Snyk Code scan` 重新設為 `main` 必要檢查並核對結果。若測試失敗或額度未恢復，應調查並回報，不要以跳過的工作取代實際掃描。

## Dependabot

GitHub 的 dependency graph、Dependabot alerts 與安全更新已啟用，可在倉庫的 **Security and quality → Dependabot** 查看警報；GitHub 會視是否有可行修補版本嘗試提出安全更新 PR。`.github/dependabot.yml` 另設定每週一台北時間 10:00 檢查版本更新：`npm` 指向包含 `pnpm-workspace.yaml` 與共用 lockfile 的 `/code` workspace 根目錄，`github-actions` 指向 `/`。各生態系一般版本更新 PR 上限為 5；安全更新不受此限制。排程不保證每次均會產生 PR，實際狀態和錯誤請查看 GitHub 的 Dependabot 更新紀錄。

Dependabot PR 不會自動合併。審查者需確認更新的 package.json 與 pnpm-lock.yaml 一致、CI 與 CodeQL 狀態，以及依專案指引在 package.json 變更後執行 `pnpm audit --json` 並更新 `docs/package.md`；目前這些報告更新不是由 Dependabot 自動完成。重設 Snyk 掃描時，應考量 Dependabot 觸發的工作流程無法使用一般 Actions secrets；不得透過執行未受信任程式碼的 `pull_request_target` 繞過限制。

通知由各使用者的 GitHub 設定決定。要接收本倉庫的安全警報，至倉庫頁面選擇 **Watch → Custom → Security alerts**（或 **All Activity**），再到 [個人通知設定](https://github.com/settings/notifications) 的 Dependabot alerts 區域選擇 GitHub 收件匣、電子郵件或摘要。查閱及接收警報也取決於帳號的倉庫權限；不要假定所有人都會收到通知。通知條件與頻率可能依嚴重程度及設定不同，既有警報或公告更新不一定觸發新通知，維護者仍應定期檢視倉庫的 Dependabot 頁面。詳見 [GitHub 安全通知說明](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-security-notifications)及 [Dependabot 通知設定](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/manage-your-dependency-security/configure-dependabot-notifications)。

## Snyk 相依套件掃描（暫停前）

CI 的獨立 `Snyk dependency scan` 工作使用 Snyk Open Source，檢查 pnpm workspace 的正式與開發相依套件。第一步以 `--severity-threshold=medium` 顯示 Medium 以上的問題；若發現問題或警戒掃描失敗，會顯示警告並繼續。第二步以 `--severity-threshold=high` 作為必要檢查：發現 High 或 Critical 漏洞，或掃描發生錯誤時，工作會失敗並阻擋合併。兩次掃描均使用 `--all-projects --dev --fail-fast`；Medium 並未修補或忽略，仍應依 `docs/package.md` 追蹤。

啟用前，請在 Snyk 帳號設定取得 API token，然後到 GitHub 倉庫的 **Settings → Secrets and variables → Actions → New repository secret**，名稱填 `SNYK_TOKEN`，值填 Snyk token。不要將 token 貼入程式碼、文件或 pull request。未設定 token 時，Snyk 工作會明確失敗並提示設定。

掃描工作在 push、手動執行及同倉庫 pull request 執行。來自 fork 的 pull request 無法取得倉庫密鑰，Snyk 工作會在 checkout 或使用密鑰前明確失敗；維護者需先審查，再將變更移至可信的同倉庫分支執行必要掃描。不可在有密鑰的 `pull_request_target` 工作中執行未信任的 PR 程式碼。兩次掃描皆以 `--remote-repo-url` 明確指定公開的 `https://github.com/MaLynn901/mono`，以提供 Snyk 辨識來源所需的資訊。Snyk 表示公開倉庫的測試不受私人測試限額限制；實際歸類仍需透過組織 Usage 觀察或向 Snyk 確認，若倉庫改為私人或轉移，應同步修改設定。請參考 [Snyk CLI 文件](https://docs.snyk.io/developer-tools/snyk-cli/getting-started-with-the-snyk-cli)及 [測試計數說明](https://docs.snyk.io/snyk-data-and-governance/what-counts-as-a-test)。

此工作只執行依賴漏洞掃描，不會上傳 Snyk 監控快照，也不會自動更新 `docs/package.md`。套件變更後仍依專案規範執行 pnpm 安全查核並更新文件。Snyk CLI 與官方 setup action 已固定版本；需要定期評估升級。

## Snyk Code 原始碼掃描（暫停前）

`Snyk Code scan` 在 `code` 目錄分析原始碼，使用組織 `malynn901`、既有 `SNYK_TOKEN` 與公開倉庫網址。Medium 以上結果供警戒檢視，High 問題或阻擋掃描執行錯誤會使工作失敗；Snyk Code 的嚴重程度不包含 Critical。兩次掃描各自執行，可能影響組織測試使用量；公開倉庫的計數方式與私人測試額度以 Snyk 實際紀錄為準。來自 fork 的 PR 無法取得 secret，需由維護者轉移至可信分支。此工作與 Snyk Open Source 依賴掃描是獨立的；是否列為 main 的必要檢查由 GitHub 分支保護另行設定。

## 密碼學資產清單（CBOM）

CI 的 `Generate cryptography inventory` 工作在 push、pull request 與手動執行時，使用固定版本 `@cyclonedx/cdxgen` 12.9.3 掃描 `code`，以 CycloneDX 1.6 產生 `cbom.json`，並上傳為 `cbom-cyclonedx` artifact，保留 30 天。可從 GitHub Actions 對應執行頁面的 Artifacts 下載；若 GitHub 或倉庫的保留政策較短，實際期限以其設定為準。

工具評估：根據 [cdxgen 官方文件](https://github.com/cdxgen/cdxgen#generate-cryptography-bill-of-materials-cbom)，它支援從 JavaScript／TypeScript 中部分 `node:crypto`、WebCrypto 與 JWT 用法推導演算法，並能輸出 CycloneDX；[CBOMkit Action](https://github.com/cbomkit/cbomkit-action#supported-languages-and-libraries) 目前未列出 JavaScript／TypeScript 支援。cdxgen 的來源偵測是有限的靜態分析，可能漏掉動態演算法、第三方套件內部、原生模組、執行時協商的 TLS 或外部服務。它不會證明系統沒有加密，也不是漏洞掃描或完整 SBOM。

工作在產生正式清單前，於 runner 暫存目錄執行 Node.js 與 WebCrypto 的 SHA-256 偵測測試；測試資料不納入實際清單。工具以 `--no-install-deps` 執行，不安裝或執行專案相依套件；掃描僅限 checkout 中的 `code`，沒有另行建立含依賴的執行環境。即使 `components` 為空，仍可能有未被辨識的加密用法。工具本身固定頂層版本，其傳遞相依依 npm 解析；升級前應重新驗證測試與輸出。artifact 可能包含專案路徑等中繼資料，分享前應檢查內容。

## CodeQL 原始碼掃描

獨立工作流程 `.github/workflows/codeql.yml` 在 push、pull request、手動觸發，以及每週一 03:23 UTC（台北時間 11:23）以標準 GitHub runner 掃描 JavaScript／TypeScript。CodeQL v4 以 commit SHA 固定，使用預設查詢套件，並將分析上傳至 GitHub 的 **Security and quality → Code scanning**。JavaScript／TypeScript 分析不需要建置或安裝專案相依套件。

工作失敗或結果上傳失敗時應查閱 Actions 紀錄；CodeQL 掃描成功不代表沒有安全警報。PR 上的 Code scanning 警報與工作執行狀態是不同檢查，是否阻擋合併取決於 GitHub Code scanning 的警報政策及分支保護設定；此工作尚未列為 main 必要檢查。檢視警報時應確認來源、資料流及實際影響；誤報可依 GitHub 的理由與權限流程標記，並保留判斷依據。避免在公開 Issue、PR 或日誌披露敏感內容。CodeQL 僅提供靜態分析，不能取代依賴漏洞查核或完整安全審查。

## PR 與套件文件檢查

本機在倉庫根目錄執行 `node --test .github/scripts/*.test.cjs`。工作流程透過 GitHub 事件資料取得 PR 說明，不把文字插入 shell。PR 建立、重新開啟、更新提交、編輯說明或轉為正式 PR 時，CI 會重新執行。使用範本的「範圍」「驗證」「風險」三個二級標題，逐項填寫。若不適用，請附原因。Dependabot 機器人僅免填說明。

- PR 的 `PR and package policy` 比較共同祖先與 PR head。推送的 `Package policy` 比較推送前後版本，首次推送功能分支及手動執行則從與 origin/main 的共同祖先比較。若基準遺失，檢查會失敗。手動執行 main 與自身沒有差異，不能取代 PR 檢查。
- 修改 code 下任何 package.json（含 scripts）須在 code 執行 `pnpm audit --json`，更新 docs/package.md，保留「pnpm audit 查核日期：YYYY-MM-DD」格式。同日重查也應記錄本次查核範圍與結果。
- 相依宣告變動、新增或刪除 manifest、鎖檔或套件修補檔變動，另須在 docs/package-changelog.md 第一筆紀錄前插入新項目，以 `## YYYY-MM-DD` 開頭，列出版本差異、查核與驗證結果，保留所有原紀錄。Dependabot PR 也須補件。
- CI 只檢查異動與基本格式。審查者須核對實際版本、查核結果、日期、驗收證據與核准範圍。CI 不會修改文件或代為簽核。

Playwright 保留 375 × 812 案例，並在 1440 × 900 與 390 × 844 驗證首頁標題、Tab 聚焦、可見外框、Enter 計數、水平溢位、未處理例外與 console 錯誤。這些案例只涵蓋首頁指定操作。

### 分支保護啟用順序

保留現有兩項必要檢查。先在可信分支的 PR 核對相同提交上的 `PR and package policy` 與 `SonarQube Cloud scan` 成功和失敗結果，確認外部貢獻重驗方式，再經授權將兩者列為必要檢查並回讀設定。不可選取推送專用的 `Package policy`。尚未設定前，新工作的失敗不一定會阻擋合併。詳見 [SonarQube 說明](./sonarqube.md)。
