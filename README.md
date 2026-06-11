# NBA Player Finder

這是一個用 VS Code 開發、可部署到 Vercel 的 Next.js 網站。使用者可以搜尋 NBA 球員，查看基本資料、球隊資訊與賽季平均數據。

## 本機執行

```bash
npm install
npm run dev
```

開啟 `http://localhost:3000`。

## 資料來源

專案的 API route 位於 `app/api/player/route.ts`。

- 沒有設定 API Key 時，網站會使用內建範例資料，方便課堂展示與離線開發。
- 若要使用即時資料，請申請 balldontlie API Key，並設定環境變數：

```bash
BALLDONTLIE_API_KEY=你的_API_Key
```

## 部署到 Vercel

1. 將專案推到 GitHub。
2. 到 Vercel 新增專案並選擇此 repo。
3. Framework Preset 選擇 `Next.js`。
4. 如果要接即時資料，在 Vercel 的 Environment Variables 加上 `BALLDONTLIE_API_KEY`。
5. 按 Deploy。

## 常用指令

```bash
npm run dev
npm run build
npm run start
```
