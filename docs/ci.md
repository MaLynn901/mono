# 持續整合

GitHub Actions 工作流程位於 `mono/.github/workflows/ci.yml`，以 `mono` 作為 Git 倉庫根目錄。推送任何分支、建立或更新 pull request 時會執行；也可在 GitHub Actions 頁面手動執行。

工作流程使用 Node.js 24.22.2、pnpm 9.6.0，以及 `code/pnpm-lock.yaml` 安裝鎖定的相依套件，接著執行 `pnpm test`、`pnpm test:jest`、Playwright 瀏覽器測試、`pnpm lint`、`pnpm typecheck` 和 `pnpm build`。任一步失敗都會令工作流程失敗。

本機可在 `code` 目錄執行相同的指令；首次使用 Playwright 前需執行 `pnpm exec playwright install chromium`，接著執行 `pnpm test:e2e`。只有將 `mono` 作為 Git 倉庫根目錄並推送到啟用 Actions 的 GitHub 倉庫後，GitHub 才會執行此工作流程；若倉庫根目錄不同，需將 `.github/workflows` 放到實際根目錄並調整 `code` 路徑。這個流程不會修改套件安全報告。

`main` 受到分支保護：變更需透過 pull request，並通過「Tests, lint, types and build」檢查，且分支須與 `main` 保持最新。保護規則同樣適用於管理員。

## Snyk 相依套件掃描

CI 的獨立 `Snyk dependency scan` 工作使用 Snyk Open Source，透過 `snyk test --all-projects --dev --fail-fast` 檢查 pnpm workspace 的正式與開發相依套件；`--fail-fast` 避免有專案掃描出錯時被忽略。掃描發現漏洞或執行失敗時，該工作會失敗；這個工作尚未加入 `main` 分支的必要狀態檢查，因此不會單獨阻擋合併。

啟用前，請在 Snyk 帳號設定取得 API token，然後到 GitHub 倉庫的 **Settings → Secrets and variables → Actions → New repository secret**，名稱填 `SNYK_TOKEN`，值填 Snyk token。不要將 token 貼入程式碼、文件或 pull request。未設定 token 時，Snyk 工作會明確失敗並提示設定。

掃描工作在 push、手動執行及同倉庫 pull request 執行。來自 fork 的 pull request 不會取得倉庫密鑰，因此 Snyk 工作會略過；若需要在合併前強制檢查 fork PR，需另行設計安全的審核及掃描流程，不可在有密鑰的 `pull_request_target` 工作中執行未信任的 PR 程式碼。Snyk 免費方案有使用限制，實際額度依帳號與倉庫類型而定；多個 workspace 可能產生多次掃描，請參考 [Snyk 測試計數說明](https://docs.snyk.io/snyk-data-and-governance/what-counts-as-a-test)。

此工作只執行依賴漏洞掃描，不會上傳 Snyk 監控快照，也不會自動更新 `docs/package.md`。套件變更後仍依專案規範執行 pnpm 安全查核並更新文件。Snyk CLI 與官方 setup action 已固定版本；需要定期評估升級。
