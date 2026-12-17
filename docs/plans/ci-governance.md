# 將 mono 協作規範納入 GitHub Actions

## 成果

讓 PR 作者在合併前看到套件文件、雙尺寸瀏覽器測試及 SonarQube Quality Gate 的結果。本機實作已核准，遠端驗證待授權。

## 範圍與限制

- 以遠端 main 為基準建立功能分支。保留現有六項工程檢查、鎖檔驗證、pnpm audit、CodeQL 和 CBOM。沿用 pnpm 9.6.0，不升級依賴。
- 只納入經公開內容檢查的專案指引、清單和範本。保留本機未追蹤檔案，排除個人設定、代理執行設定、私人進度和憑證。模型分派、計畫核准、人工審查及簽核由人與 Codex 處理。
- 維持 Snyk 暫停，2027-01-03 再評估。無部署，無自動提交或回寫文件。僅檢查文件異動與格式，內容正確性由審查者核對。

## 里程碑與預計變更

| 階段 | 路徑與工作 |
|---|---|
| 1. 文件及套件 | 在 `.github/workflows/ci.yml`、`.github/scripts/ci-policy.cjs` 和同名測試加入差異檢查。使用 Git 基準和提交物件，處理首次 push、重新命名、刪除及多個 workspace。缺少必要基準須明示失敗。 |
| 2. 驗收 | 新增 `.github/pull_request_template.md`，檢查 PR 的範圍、測試證據、風險與不適用原因。編輯 PR 說明後可重新驗證。保留 Dependabot 原生說明，機器人 PR 仍須通過套件、測試與安全檢查。 |
| 3. UI | 在 `code/tests/e2e/app.spec.ts` 補雙尺寸案例，保留 375 × 812 回歸。使用現有 Chromium 與模擬服務。 |
| 4. 品質 | 在 `.github/workflows/sonarqube.yml` 核對本次分析結果並設定有界等待。更新 `docs/ci.md`、`docs/sonarqube.md`，列出必要檢查、限制及排錯方式。 |
| 5. 遠端驗證 | 另經授權提交、推送並建立 PR。核對同一提交的檢查名稱和來源，再調整 main 分支保護，保留原有規則並回讀確認。 |

## 驗收條件

| 情境 | 預期結果 | 驗證方式 | 實測 |
|---|---|---|---|
| 工作區 package.json 僅改 scripts | 缺 docs/package.md 失敗，補齊後通過 | Node 測試正反案例 | 本機正反案例通過 |
| 新增、更新或修補依賴 | 另須追加 docs/package-changelog.md，不能刪除舊紀錄。無套件異動不要求改文件 | 比對 manifest、lockfile 與文件差異，涵蓋多套件及只改鎖檔的修補 | 本機正反案例及 PR #40 歷史差異通過 |
| PR 說明空白、只有範本或包含特殊字元 | 缺證據明示失敗，補齊可重驗。文字只作資料，不進入 shell 指令 | 測試事件資料及 PR 編輯 | 本機事件資料通過，待 GitHub 編輯事件 |
| 首頁 / 在 1440 × 900 和 390 × 844 | 標題可見，Tab 可聚焦共用按鈕且有焦點提示，Enter 後計數增加，無水平溢位、未處理例外及非預期 console error | Playwright 分別執行，保留原測試 | 本機 13 項 E2E 通過 |
| SonarQube 分析 | LCOV 非空且本次 Gate 通過才成功。失敗、逾時或缺結果不能當成通過 | 核對分析識別碼、PR 提交及檢查結論 | LCOV 非空，待雲端實測 |
| fork 或無 secret 的 PR | 不提供秘密，不執行有權限的外部程式碼。清楚列出可信分支重驗流程，跳過掃描不得認作 Gate 通過 | 驗證事件分流及失敗提示，未確認可行前不強制新門檻 | 設定已核對，待遠端實測 |
| main 合併保護 | 保留工程及 audit 兩項，新增文件檢查和 Quality Gate。失敗會阻擋，全部通過後解除該阻擋 | 先記錄原設定，驗證 PR 正反案例與 API 回讀，不實際合併 | 未修改，待核准 |

## 驗證與風險

- 依 DONE.md 在 code 分別執行 pnpm lint、typecheck、test、test:jest、test:e2e、build 及 test:coverage，另跑政策測試、工作流程語法及 Git 差異檢查。記錄實際退出碼，未執行項目保留待測。
- 對照 docs/checklists/frontend-review.md。若發現產品 UI 缺陷，先回報並另核准修正範圍。
- Dependabot 無法自行補齊專案文件時，需維護者補件。Quality Gate 服務故障可能延遲合併。若新規則誤擋，依原設定提出回復方案，經核准後處理，不繞過必要檢查。
- 先核准本機實作。公開檔案清單、Git 提交、推送、建立 PR 與遠端變更分階段確認。合併與部署不在本計畫內。
