# 🚀 【水跨桃園 AquaRoute Taoyuan】專案上下文交接手冊 (Context Handover)

> **這份文件的作用**：當你在 Antigravity 開啟**新的對話**並指定工作目錄為 `/Users/pei__i/Desktop/NovProject` 時，可以直接把底部的「新對話啟動提示詞」複製貼上，AI 就能瞬間無縫繼承目前所有的進度、決策背景與程式碼！

---

## 📌 一、專案核心資訊與目前狀態

* **競賽名稱**：【為桃園做研究】115年度桃園市政府大專校院學生創新點子及研究實作競賽
* **參賽組別**：**創新點子組**（一階段評審，50% 創新性 ＋ 50% 影響力）
* **報名截止**：**115 年 11 月 30 日（日）23:59**
* **提案主題領域**：**觀光行銷**（跨領域：資訊科技 ＋ 環境永續 ＋ 教育文化）
* **專案名稱**：水跨桃園 AquaRoute Taoyuan — 結合桃園水文化科普與 AI 智慧行程規劃之互動式旅遊平台
* **目前檔案存放目錄**：`/Users/pei__i/Desktop/NovProject`
  * `web/`：完整的網頁原始碼（`index.html`, `styles.css`, `data.js`, `app.js`）
  * `proposal-form-draft.md`：報名用提案資料表完稿（字數嚴格符合官方限制）
  * `advisor-discussion-outline.md`：給指導教授看的快速大綱
  * `team-collaboration-outline.md`：給團隊夥伴討論與分工的大綱
  * `spots-inventory.md`：目前內建 24 處景點清單

---

## 💡 二、專案核心創新設計與架構決策

1. **敘事主軸（水的旅程）**：以石門水庫（源頭） ➔ 千口埤塘 ➔ 河川／水圳 ➔ 海岸藻礁／濕地貫穿全桃園地景。
2. **雙軌科普與遊戲化**：每個景點附帶「🧒 兒童版／📱 大眾版」水知識圖卡與測驗，答對解鎖 6 大水滴徽章。
3. **AI 智慧行程排程（核心亮點）**：
   * 支援 1～5 日遊，提供對應推薦景點數。
   * 支援自駕／大眾運輸／YouBike（選單車漫遊自動帶出 YouBike 與水岸自行車廊道）。
   * 潮汐時間精準匹配（觀新藻礁自動對齊 13:00–16:00 乾潮）。
   * 午餐（11:00–13:00）與夜市（17:00–20:00）自動順路預留且**跨日不重複**。
   * 雨天情境自動啟動室內館舍備案。
   * 行程手動微調：支援 ▲ / ▼ 排序、🔄 順路換一個、✕ 即時刪除。
   * 支援 Google Maps 每日多點路線導航與 PDF/TXT 匯出。
4. **免安裝與資料保存**：採用網頁版（Web App / PWA），具備 L1 本機存 ➔ L2 分享碼還原 ➔ L3 市民卡/LINE 綁定的漸進式儲存架構。

---

## 🎯 三、下一階段待辦事項 (Next Steps)

1. **與指導老師確認**：使用 `advisor-discussion-outline.md` 取得指導教師同意。
2. **補充新景點**：依使用者整理之名單擴充 `web/data.js` 資料庫。
3. **報名送件**：11/30 前至競賽官網完成線上報名與上傳。

---

## 📋 四、換到「新對話」時的複製貼上提示詞 (Prompt)

當你開新對話並將工作目錄設在 `/Users/pei__i/Desktop/NovProject` 時，請直接複製以下這段發送給 AI：

```markdown
我們正在進行【為桃園做研究】115年度競賽的提案：「水跨桃園 AquaRoute Taoyuan」。
所有專案文件、報名資料表草稿以及完整的網頁 Prototype 程式碼都在目前的工作目錄中：
- 專案交接手冊：CONTEXT-HANDOVER.md
- 報名資料表草稿：proposal-form-draft.md
- 網頁專案原始碼：web/ (index.html, styles.css, data.js, app.js)
- 景點清單：spots-inventory.md

請先讀取 CONTEXT-HANDOVER.md 與 proposal-form-draft.md，並告訴我你已準備好繼續推進專案！
```
