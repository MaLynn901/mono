# 持續整合

GitHub Actions 工作流程位於 `mono/.github/workflows/ci.yml`，以 `mono` 作為 Git 倉庫根目錄。推送任何分支、建立或更新 pull request 時會執行；也可在 GitHub Actions 頁面手動執行。

工作流程使用 Node.js 24.22.2、pnpm 9.6.0，以及 `code/pnpm-lock.yaml` 安裝鎖定的相依套件，接著執行 `pnpm test`、`pnpm test:jest`、Playwright 瀏覽器測試、`pnpm lint`、`pnpm typecheck` 和 `pnpm build`。任一步失敗都會令工作流程失敗。

本機可在 `code` 目錄執行相同的指令；首次使用 Playwright 前需執行 `pnpm exec playwright install chromium`，接著執行 `pnpm test:e2e`。只有將 `mono` 作為 Git 倉庫根目錄並推送到啟用 Actions 的 GitHub 倉庫後，GitHub 才會執行此工作流程；若倉庫根目錄不同，需將 `.github/workflows` 放到實際根目錄並調整 `code` 路徑。這個流程不會修改套件安全報告。

`main` 受到分支保護：變更需透過 pull request，並通過「Tests, lint, types and build」檢查，且分支須與 `main` 保持最新。保護規則同樣適用於管理員。
