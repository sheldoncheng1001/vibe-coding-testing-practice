> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】頁面應正確渲染登入表單元素
**範例輸入**：無（初始載入）  
**期待輸出**：畫面包含標題「歡迎回來」、Email 輸入框、密碼輸入框、登入按鈕

---

## [x] 【前端元素】Email 輸入框應有正確的 placeholder 與 autocomplete 屬性
**範例輸入**：無（初始載入）  
**期待輸出**：placeholder 為 `you@example.com`，autocomplete 為 `email`

---

## [x] 【前端元素】密碼輸入框應為 password 類型且有正確屬性
**範例輸入**：無（初始載入）  
**期待輸出**：type 為 `password`，placeholder 為 `至少 8 個字元，需包含英數`，autocomplete 為 `current-password`

---

## [x] 【function 邏輯】Email 格式驗證 — 無效格式應顯示錯誤訊息
**範例輸入**：Email = `invalid-email`，密碼 = `password1`  
**期待輸出**：顯示錯誤訊息「請輸入有效的 Email 格式」

---

## [x] 【function 邏輯】密碼驗證 — 少於 8 字元應顯示錯誤訊息
**範例輸入**：Email = `user@example.com`，密碼 = `pass1`  
**期待輸出**：顯示錯誤訊息「密碼必須至少 8 個字元」

---

## [x] 【function 邏輯】密碼驗證 — 缺少數字應顯示錯誤訊息
**範例輸入**：Email = `user@example.com`，密碼 = `abcdefgh`  
**期待輸出**：顯示錯誤訊息「密碼必須包含英文字母和數字」

---

## [x] 【function 邏輯】密碼驗證 — 缺少英文字母應顯示錯誤訊息
**範例輸入**：Email = `user@example.com`，密碼 = `12345678`  
**期待輸出**：顯示錯誤訊息「密碼必須包含英文字母和數字」

---

## [x] 【function 邏輯】Email 與密碼皆無效時應同時顯示兩個錯誤訊息
**範例輸入**：Email = `bad`，密碼 = `123`  
**期待輸出**：同時顯示「請輸入有效的 Email 格式」和「密碼必須至少 8 個字元」

---

## [x] 【Mock API】登入成功應導向 /dashboard
**範例輸入**：Email = `user@example.com`，密碼 = `password1`（MSW 預設 success）  
**期待輸出**：呼叫 `login()` 後導向 `/dashboard`

---

## [x] 【Mock API】登入失敗 — API 回傳錯誤訊息應顯示在 error banner
**範例輸入**：Email = `user@example.com`，密碼 = `password1`（MSW 設定 `invalid_password`）  
**期待輸出**：顯示 error banner 含「密碼錯誤」

---

## [x] 【Mock API】登入失敗 — 伺服器錯誤應顯示預設錯誤訊息
**範例輸入**：Email = `user@example.com`，密碼 = `password1`（MSW 設定 `server_error`）  
**期待輸出**：顯示 error banner 含「伺服器錯誤，請稍後再試」

---

## [x] 【前端元素】登入中按鈕應顯示 loading 狀態且表單 disabled
**範例輸入**：提交表單後，API 回應前  
**期待輸出**：按鈕文字變為「登入中...」，Email/密碼輸入框變為 disabled

---

## [x] 【驗證權限】已登入用戶訪問登入頁應自動導向 /dashboard
**範例輸入**：`isAuthenticated` 為 `true`  
**期待輸出**：自動導向 `/dashboard`

---

## [x] 【function 邏輯】authExpiredMessage 存在時應顯示在 error banner
**範例輸入**：`authExpiredMessage` = `登入已過期，請重新登入`  
**期待輸出**：顯示 error banner 含「登入已過期，請重新登入」，並呼叫 `clearAuthExpiredMessage()`
