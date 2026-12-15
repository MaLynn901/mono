# 本機 SonarQube 掃描

`mono` 的掃描設定位於儲存庫根目錄的 `sonar-project.properties`，專案鍵為 `malynn901-mono`。掃描範圍包含 `code/apps/web/src` 和各共用套件；`tests` 目錄中的檔案歸類為測試。建置產物、相依套件和 coverage 目錄不列入分析。

## 本機服務與授權

本機現有的 SonarQube 服務可由瀏覽器開啟 [http://127.0.0.1:19091](http://127.0.0.1:19091)。登入後，產生具有分析權限的 token；若 `malynn901-mono` 尚未存在，需有建立專案的權限，或由管理員先建立專案並授予分析權限。請將 token 存在目前終端機的環境變數 `SONAR_TOKEN`，不要寫入專案、命令歷史、Git 或分享給他人。

例如，使用下列指令後貼上 token 並按 Enter；輸入不會顯示：

```sh
read -rs 'SONAR_TOKEN?SonarQube token: '
export SONAR_TOKEN
echo
```

## 執行掃描

從 `mono` 目錄執行。以下使用本機已有的 Docker SonarScanner 映像，與目前 SonarQube 容器共用網路，因此容器內的 `127.0.0.1:9000` 對應 SonarQube：

```sh
docker run --rm \
  --network container:sonarqube-postgres-sonarqube-1 \
  -e SONAR_HOST_URL=http://127.0.0.1:9000 \
  -e SONAR_TOKEN \
  -v "$PWD:/usr/src:ro" \
  sonarsource/sonar-scanner-cli:latest \
  -Dsonar.working.directory=/tmp/mono-scannerwork
```

若 SonarQube 容器名稱改變，請先用 `docker ps` 確認後調整 `--network`。完成後可在 SonarQube 的專案頁面查看掃描結果及 Quality Gate；掃描上傳成功不代表 Quality Gate 已通過。掃描結束後可執行 `unset SONAR_TOKEN` 清除目前 shell 中的 token。

## GitHub Actions 與 SonarQube Cloud

`.github/workflows/sonarqube.yml` 準備使用 GitHub 託管 runner，將掃描結果送往 SonarQube Cloud；它與本機 SonarQube 的資料和憑證分開。現有的 [SonarQube Cloud mono 專案](https://sonarcloud.io/project/overview?id=MaLynn901_mono2) 已綁定 GitHub 公開倉庫。啟用 CI-based analysis 前需在 GitHub 儲存庫設定：

- Actions secret `SONAR_TOKEN`：具有該雲端專案分析權限的 token。
- Actions variables `SONAR_ORGANIZATION` 和 `SONAR_PROJECT_KEY`：目前設定為 `malynn901` 和 `MaLynn901_mono2`。

如果雲端專案啟用了 Automatic Analysis，須在專案設定中關閉，避免與 CI-based analysis 衝突。設定完成後，workflow 在 main push、pull request 和手動觸發時執行；來自 fork 的 PR 不會取得 repository secret，因此掃描 job 會跳過。缺少設定時 job 會失敗並提示，不會視為掃描通過。掃描成功代表分析已上傳，不等同 Quality Gate 通過；目前未將 Quality Gate 設為合併必要條件。

## 測試覆蓋率

在 `code` 執行 `pnpm install --frozen-lockfile` 和 `pnpm test:coverage`，Vitest 會執行 packages 與網頁互動測試，產生 `code/coverage/lcov.info`。掃描器透過 `sonar.javascript.lcov.reportPaths` 匯入報告；本機掃描前也應先產生報告。此報告不包含 Jest 和 Playwright 測試的覆蓋率，未執行的程式碼不會自動視為已覆蓋。

GitHub Actions 在掃描前安裝相依套件、執行覆蓋率測試，並確認 LCOV 檔案存在。Quality Gate 由 SonarQube 評估，掃描工作成功僅表示上傳成功；請在專案頁面確認 Quality Gate。
