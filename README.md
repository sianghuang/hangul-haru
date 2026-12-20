# 한글하루 Hangul Haru · 韓文零基礎練習

獨立於 `kana-biyori` 的韓文入門網站。免安裝、免登入，純 HTML / CSS / JavaScript，可直接透過 GitHub Pages 部署。

## 功能

- **01 字母**：10 個基本母音＋14 個基本子音，另有 11 個延伸母音與 5 個緊音子音可開啟；**字母表固定顯示全部 40 個字母**，點選未啟用字母會自動加入練習
- **02 拼音節**：透過 Unicode 韓文字組拆解，將子音＋母音（可選 받침 收尾子音）與常見詞彙連結
- **03 單字**：生活、美食、旅遊、問候等 100+ 個常用韓文詞彙。單字、例字、延伸詞與單音特訓的羅馬拼音逐字對齊，例如 감사합니다 → gam sa ham ni da。
- **04 [單音特訓](https://sianghuang.github.io/hangul-haru/#focus)**：從 202 個詞句中選初聲、母音、7 種基本收尾或完整音節。點卡片看拼音和中文，按「下一個」直接換字，可開啟換字自動唸。每輪不重複，練完自動循環。關閉盲看可直接看答案，揭曉的進度按練習目標分開記錄。
  - 從字母或有多組例字的音節揭曉頁也能直接開始特訓。選單括號內是題數，完整音節只列至少有兩個例字的項目。
  - 依拼寫比對任一位置，初聲 ㄱ 會選到 가、기、국，完整音節 가 則不含 각。實際讀音可能因連音和音變而不同。特訓涵蓋所有分類，獨立於原本的課程範圍。
- **韓國旅行速查表**：獨立 `travel/` 頁面，124 句中韓對照與羅馬拼音，每個韓文字塊下方對齊羅馬拼音、按詞發音／整句發音、跨情境搜尋、收藏、韓語雙數字系統與數字轉換
- **盲看閃卡**：先看韓文，揭曉後才顯示羅馬拼音、中文與延伸字詞
- **語音**：瀏覽器 `speechSynthesis` 的 `ko-KR` 語音，需裝置有支援的語音引擎
- **本機學習進度**：當日翻卡題數、各階段見過的字與練習百分比
- **快捷鍵**：`Space` 或 `Enter` 揭曉／下一題；`→` 略過
- 手機、桌機都支援；無第三方套件、無追蹤碼

> 音節的字母分解與羅馬拼音是入門輔助。韓語連音、收尾子音、同化和音變不能單靠羅馬拼音完整呈現。

- **韓劇情話 Cheat Sheet**：獨立 `drama/` 頁面，劇中經典短句與明確標示的原創深情對白；繁中翻譯、逐韓文字塊羅馬拼音、字塊／單詞／整句語音、搜尋、收藏、隨機抽句。

## 快速啟動

直接開啟 `index.html`，或在本資料夾執行：

```bash
python3 -m http.server 8000
```

瀏覽 `http://localhost:8000`，旅遊速查表位於 `http://localhost:8000/travel/`，韓劇情話位於 `http://localhost:8000/drama/`。

如有 Node.js 18 以上版本，可執行 `node --test tests/*.test.cjs travel/smoke.test.cjs drama/smoke.test.cjs` 驗證字母表、單音特訓、旅行速查、韓劇情話、發音對齊與主要互動。

## GitHub Repository 與部署

- Repository：<https://github.com/sianghuang/hangul-haru>
- 網址（啟用 Pages 後）：<https://sianghuang.github.io/hangul-haru/>

若 GitHub Pages 尚未開啟，請至本 Repository：

1. **Settings → Pages**
2. 在 **Build and deployment** 下，**Source** 選 **Deploy from a branch**。
3. **Branch** 選 `main`，資料夾選 `/(root)`，按 **Save**。
4. 等待 GitHub 顯示部署成功後，即可使用上述網址。

練習首頁與旅行速查表共用 `travel/syllables.js` 對齊拼音；不依賴日文 `kana-biyori` 專案，也不需要任何後端服務。

## 檔案

```
hangul-haru/
├── index.html  # UI、教學與控制項
├── style.css   # 排版與手機版樣式
├── app.js      # 韓文字母、詞彙、練習邏輯
├── drama/
│   ├── index.html  # 韓劇情話頁面
│   ├── drama.css   # 情話頁樣式
│   ├── drama.js    # 搜尋／收藏／發音／複製
│   ├── lines.js    # 已核對原句與原創對白
│   └── smoke.test.cjs # 韓劇情話功能測試
├── travel/
│   ├── index.html  # 獨立旅行速查頁面
│   ├── travel.css  # 速查頁樣式，不影響練習首頁
│   ├── travel.js   # 搜尋、收藏、語音、數字
│   ├── syllables.js # 韓文字塊／羅馬拼音對齊
│   └── phrases.js  # 124 句分類旅行韓文
└── README.md   # 說明與部署步驟
```

本專案不會寫入或影響其他 Repository。