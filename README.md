# 水跨桃園 AquaRoute Taoyuan

「水跨桃園」是結合桃園水文化科普與 AI 行程規劃的互動式旅遊網頁 Prototype。

## 啟動方式

直接用瀏覽器開啟 [`web/index.html`](web/index.html) 即可使用。

## 功能

- 桃園水庫、埤塘、河川、海岸與文化景點互動地圖
- 景點篩選、快速加入行程與水路故事線
- 兒童版／大眾版水文化科普卡與互動測驗
- 水滴護照徽章收集
- 1～5 日 AI 行程規劃
- 自駕、大眾運輸與 YouBike 交通情境
- 雨天室內備案、潮汐提醒與季節活動串聯
- 用餐時間預留與鄰近餐點推薦
- 行程卡排序、跨日拖放、景點替換與移除
- Google Maps 導航、TXT 匯出、PDF 列印與分享碼

## 官方連結檢查

策展站點的 `officialUrl` 只採用桃園觀光導覽網 API 的正式頁面或 `Links.Link` 官方網站欄位；沒有確認網址的站點不會渲染連結。檢查狀態碼：

```bash
node scripts/check-official-links.mjs
```

## 檔案結構

```text
web/
├── index.html   # 頁面結構與互動元件
├── styles.css   # 視覺樣式與響應式版面
├── data.js      # 景點、餐飲、科普與測驗資料
└── app.js       # 地圖、排程、用餐推薦與保存邏輯
```

## 資料與授權

景點與餐飲內容為提案 Prototype 使用的整理資料。地圖圖磚依執行環境使用相應的圖磚服務，頁面會顯示服務商 attribution。
