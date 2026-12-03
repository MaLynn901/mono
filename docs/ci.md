# 持續整合

GitHub Actions 工作流程位於 `mono/.github/workflows/ci.yml`，以 `mono` 作為 Git 倉庫根目錄。推送任何分支、建立或更新 pull request 時會執行；也可在 GitHub Actions 頁面手動執行。

工作流程使用 Node.js 24.22.2、pnpm 9.6.0，以及 `code/pnpm-lock.yaml` 安裝鎖定的相依套件，接著執行 `pnpm test`、`pnpm test:jest`、Playwright 瀏覽器測試、`pnpm lint`、`pnpm typecheck` 和 `pnpm build`。任一步失敗都會令工作流程失敗。

本機可在 `code` 目錄執行相同的指令；首次使用 Playwright 前需執行 `pnpm exec playwright install chromium`，接著執行 `pnpm test:e2e`。只有將 `mono` 作為 Git 倉庫根目錄並推送到啟用 Actions 的 GitHub 倉庫後，GitHub 才會執行此工作流程；若倉庫根目錄不同，需將 `.github/workflows` 放到實際根目錄並調整 `code` 路徑。這個流程不會修改套件安全報告。

`main` 受到分支保護：變更需透過 pull request，並通過「Tests, lint, types and build」及「Snyk dependency scan」檢查，且分支須與 `main` 保持最新。保護規則同樣適用於管理員。

## Snyk 相依套件掃描

CI 的獨立 `Snyk dependency scan` 工作使用 Snyk Open Source，檢查 pnpm workspace 的正式與開發相依套件。第一步以 `--severity-threshold=medium` 顯示 Medium 以上的問題；若發現問題或警戒掃描失敗，會顯示警告並繼續。第二步以 `--severity-threshold=high` 作為必要檢查：發現 High 或 Critical 漏洞，或掃描發生錯誤時，工作會失敗並阻擋合併。兩次掃描均使用 `--all-projects --dev --fail-fast`；Medium 並未修補或忽略，仍應依 `docs/package.md` 追蹤。

啟用前，請在 Snyk 帳號設定取得 API token，然後到 GitHub 倉庫的 **Settings → Secrets and variables → Actions → New repository secret**，名稱填 `SNYK_TOKEN`，值填 Snyk token。不要將 token 貼入程式碼、文件或 pull request。未設定 token 時，Snyk 工作會明確失敗並提示設定。

掃描工作在 push、手動執行及同倉庫 pull request 執行。來自 fork 的 pull request 無法取得倉庫密鑰，Snyk 工作會在 checkout 或使用密鑰前明確失敗；維護者需先審查，再將變更移至可信的同倉庫分支執行必要掃描。不可在有密鑰的 `pull_request_target` 工作中執行未信任的 PR 程式碼。每次工作執行兩次掃描，可能增加 Snyk 免費方案額度使用；請參考 [Snyk 測試計數說明](https://docs.snyk.io/snyk-data-and-governance/what-counts-as-a-test)。

此工作只執行依賴漏洞掃描，不會上傳 Snyk 監控快照，也不會自動更新 `docs/package.md`。套件變更後仍依專案規範執行 pnpm 安全查核並更新文件。Snyk CLI 與官方 setup action 已固定版本；需要定期評估升級。
