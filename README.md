# GitHub Actions CI Demo

驗證「每一次修改都會自動觸發 GitHub Actions」的範例專案。

## 流程（`.github/workflows/ci.yml`）

| 觸發時機 | 說明 |
|---|---|
| `push`（任何分支） | 每次推送 commit 都會執行 |
| `pull_request` | 開 PR 或更新 PR 時執行 |
| `workflow_dispatch` | 可在 Actions 頁面手動按「Run workflow」 |

執行內容：

1. **Lint**：`ruff check` 與 `ruff format --check`（程式風格不符就失敗）
2. **Test**：在 Python 3.10 / 3.12 / 3.13 三個版本平行跑 `pytest`
3. **Summary**：全部通過後，在執行頁面寫出觸發事件、分支、commit 摘要

## 如何確認自己的修改有觸發 Actions

1. 修改任一檔案（例如 `src/demo/roc_id.py`），commit 後 `git push`
2. 到 repo 的 **Actions** 分頁，會看到一筆新的 CI 執行，標題就是你的 commit 訊息
3. 綠色勾勾 = 通過；紅色叉叉 = 失敗，點進去可看哪一步出錯

想看失敗長什麼樣子：把 `tests/test_roc_id.py` 裡任一個預期值改錯再 push，CI 會變紅；改回來再 push 又會變綠。

## 本機先跑一遍

```bash
pip install -e ".[dev]"
ruff check . && ruff format --check .
pytest -v
```
