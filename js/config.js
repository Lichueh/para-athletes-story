/* ============================================================
   網站設定：影片、封面都只改這一個檔案
   ------------------------------------------------------------
   上傳 GitHub 之後，把 src 換成 GitHub 上的檔案網址即可，例如
   'https://<帳號>.github.io/<專案>/video/K4.mp4'
   或 'https://raw.githubusercontent.com/...'（建議用 GitHub Pages）。
   GitHub 單一檔案上限 100 MB，影片請先剪短、壓縮。
   ============================================================ */
window.SITE = {

  /* 草稿模式：true 會在影片下方顯示「待辦」小字（時間碼、檔案），正式上線改成 false */
  draft: false,

  /* 封面：Blender 動畫。還沒算好前留 null，封面會顯示靜態的手撕紙卡。 */
  cover: {
    desktop: null,      // 例：'video/cover-16x9.mp4'（1920×1080，8–12 秒無縫循環）
    desktopWebm: null,  // 例：'video/cover-16x9.webm'
    mobile: null,       // 例：'video/cover-9x16.mp4'（1080×1920）
    mobileWebm: null,
    poster: null        // 例：'img/cover-poster.jpg'（載入前、或使用者關閉動態效果時顯示）
  },

  /* 影片：每段一筆。start / end 是「初剪影片」裡的秒數；
     六段都已剪成獨立短片放在 video/ 資料夾，start/end 留 null。
     上傳 GitHub 後把 src 換成線上網址。 */
  videos: {
    K4: {
      src: 'video/K4.mp4', start: null, end: null,
      who: '李凱琳', role: '前帕運視障柔道選手',
      quote: '好像我沒有繼續訓練跟比賽，我好像就什麼都不是。',
      todo: '已剪好：取自初剪「凱琳-002.mp4」12:33.2–13:14.7'
    },
    F3: {
      src: 'video/F3.mp4', start: null, end: null,
      who: '范榮玉', role: '聽奧羽球金牌選手',
      quote: '我們在整個選手養成階段，就會因為訓練而壓縮了很多學習的機會跟時間。',
      todo: '已剪好：取自初剪「0401范榮玉選手.mp4」08:35.4–09:19.2'
    },
    K3: {
      src: 'video/K3.mp4', start: null, end: null,
      who: '李凱琳', role: '前帕運視障柔道選手',
      quote: '就很期待說好像有比賽可以去比，可是後來又收到通知說，因為沒有經費，所以又取消。',
      todo: '已剪好：取自初剪「凱琳-002.mp4」07:01.8–07:54.6'
    },
    K5: {
      src: 'video/K5.mp4', start: null, end: null,
      who: '李凱琳', role: '前帕運視障柔道選手',
      quote: '我好像沒辦法跟社會直接連結上，我會跟身邊的人說我有很深的抽離感。',
      todo: '已剪好：取自初剪「凱琳-002.mp4」28:39.0–30:01.4'
    },
    F6: {
      src: 'video/F6.mp4', start: null, end: null,
      who: '范榮玉', role: '聽奧羽球金牌選手',
      quote: '如果以企業角度來設想，我為什麼要聘身心障礙運動員？',
      todo: '已剪好：取自初剪「0401范榮玉選手.mp4」12:44.6–13:23.6'
    },
    F7: {
      src: 'video/F7.mp4', start: null, end: null,
      who: '范榮玉', role: '聽奧羽球金牌選手',
      quote: '運動員這個身份，不會是你進入職場加分的東西。',
      todo: '已剪好：取自初剪「0401范榮玉選手.mp4」14:46.3–15:18.2'
    }
  }
};
