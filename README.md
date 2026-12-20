# 한글하루 Hangul Haru · 韓文零基礎練習

獨立於 `kana-biyori` 的韓文入門網站。免安裝、免登入，純 HTML / CSS / JavaScript，可直接透過 GitHub Pages 部署。

## 功能

- **字母**：預設 10 個基本母音與 14 個基本子音。字母表顯示全部 40 個字母，選取灰色字母即可加入練習。
- **拼音節**：練習子音與母音的組合，可從設定加入收尾子音。揭曉後，字母和拼音節的「例字」旁都有選音練習捷徑。點回原分頁即可繼續原題。
- **[單字](https://sianghuang.github.io/hangul-haru/#words)**：預設從 263 個詞句隨機出題，每輪不重複。可改選日常、美食、旅遊或問候，也能點「選音練習」指定初聲、母音、收尾或完整音節。按「全部單字」取消選音，舊版 `#focus` 連結仍能進入初聲 ㄱ。
  - 點卡片顯示或隱藏拼音和中文，按「下一個」直接換字。可開啟「換字自動唸」，關閉盲看則直接顯示答案。揭曉後可展開延伸詞。
  - 標色依拼寫比對任意位置，實際發音可能因連音和音變而不同。單字、例字與延伸詞的拼音逐字對齊，例如 감사합니다 → gam sa ham ni da。
  - 選音練過的詞也會計入完整詞庫進度。選音進度仍依目標分別記錄。單字隨機開關獨立於字母與拼音節。
- [旅行速查](https://sianghuang.github.io/hangul-haru/travel/)收錄 11 種情境、124 句常用韓文。急用時點「緊急」或「放大韓文」給對方看。數字換算可切換漢字數字和固有數字，分別保留本次輸入。
- [韓劇情話](https://sianghuang.github.io/hangul-haru/drama/)收錄 12 句劇中原句與 42 句原創對白。可按劇名、心情或來源找台詞，切換點詞聽和點字聽，或在目前結果中連續抽句。
- 兩頁都支援中文、韓文與拼音搜尋，忽略空格和標點。可收藏句子、顯示或隱藏逐字拼音、播放整句或慢速跟讀。
- **盲看閃卡**：三種模式都能點卡片看答案，再點一次隱藏。按「下一個」可直接換題，沒看答案的題目不計入進度。
- **語音**：瀏覽器 `speechSynthesis` 的 `ko-KR` 語音，需裝置有支援的語音引擎
- **本機學習進度**：當日翻卡題數、各階段見過的字與練習百分比
- **快捷鍵**：按 `Space` 顯示或隱藏答案，`→` 換題。
- 手機、桌機都支援；無第三方套件、無追蹤碼

> 音節的字母分解與羅馬拼音是入門輔助。韓語連音、收尾子音、同化和音變不能單靠羅馬拼音完整呈現。

## 快速啟動

直接開啟 `index.html`，或在本資料夾執行：

```bash
python3 -m http.server 8000
```

瀏覽 `http://localhost:8000`，旅遊速查表位於 `http://localhost:8000/travel/`，韓劇情話位於 `http://localhost:8000/drama/`。

如有 Node.js 18 以上版本，可執行 `node --test tests/*.test.cjs travel/smoke.test.cjs drama/smoke.test.cjs` 驗證字母表、單字與選音、旅行速查、韓劇情話、發音對齊與主要互動。

開啟 `tests/responsive.html` 可並排檢查三種手機尺寸，加上 `#travel` 或 `#drama` 可檢查兩個速查頁。測試頁使用沙盒 iframe，練習不會改寫使用者進度。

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
├── guides.css    # 速查頁共用版面
├── guides.js     # 搜尋、收藏、語音和大字模式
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