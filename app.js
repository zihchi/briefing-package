// ==========================================
// 📦 簡報箱主核心引擎 (Core Engine) - 極速競速優化版 + 雙引擎解析架構 + 機隊升級
// ==========================================

// ------------------------------------------
// 🌐 全域變數與系統資料庫 (Global State)
// ------------------------------------------
const MONOSPACE_FONT = "font-family: ui-monospace, 'SF Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;";

let notamMapInstance = null;
let notamActiveLayers = [];
let notamFeatures = [];
let notamRoutes = [];
let atcRouteLayers = [];      // ATC 航路具現化：地圖圖層
let atcWaypointDB = null;     // 航點座標資料庫 (data/waypoints.json)
let atcWaypointDBLoading = null;
let curfewClockInterval = null;
let currentToolUrl = null;    // 目前開啟中的工具；再次點選同一鍵即關閉

// ✈️ Turbli 航班資料庫
// >>> FLIGHTGROUPS AUTO-GENERATED — 由 scripts/update-flights.mjs 依 TDX 班表產生。
//     可手動編輯，但重跑腳本會覆蓋此區塊(兩個標記之間)。
const flightGroups = [
  { region: "東北亞航線 (日韓)", flights: [
      { flightNo: "300", route: "RMQ/TAK" }, { flightNo: "301", route: "TAK/RMQ" },
      { flightNo: "302", route: "RMQ/OKA" }, { flightNo: "303", route: "OKA/RMQ" },
      { flightNo: "306", route: "RMQ/UKB" }, { flightNo: "307", route: "UKB/RMQ" },
      { flightNo: "308", route: "RMQ/SHI" }, { flightNo: "309", route: "SHI/RMQ" },
      { flightNo: "310", route: "RMQ/PUS" }, { flightNo: "311", route: "PUS/RMQ" },
      { flightNo: "312", route: "RMQ/OKA" }, { flightNo: "313", route: "OKA/RMQ" },
      { flightNo: "314", route: "RMQ/NRT" }, { flightNo: "315", route: "NRT/RMQ" },
      { flightNo: "316", route: "RMQ/KMJ" }, { flightNo: "317", route: "KMJ/RMQ" },
      { flightNo: "318", route: "RMQ/CTS" }, { flightNo: "319", route: "CTS/RMQ" },
      { flightNo: "320", route: "RMQ/NGO" }, { flightNo: "321", route: "NGO/RMQ" },
      { flightNo: "360", route: "KHH/UKB" }, { flightNo: "361", route: "UKB/KHH" },
      { flightNo: "362", route: "KHH/OKA" }, { flightNo: "363", route: "OKA/KHH" },
      { flightNo: "800", route: "TPE/NRT" }, { flightNo: "801", route: "NRT/TPE" },
      { flightNo: "802", route: "TPE/NRT" }, { flightNo: "803", route: "NRT/TPE" },
      { flightNo: "804", route: "TPE/NRT" }, { flightNo: "805", route: "NRT/TPE" },
      { flightNo: "820", route: "TPE/KIX" }, { flightNo: "821", route: "KIX/TPE" },
      { flightNo: "822", route: "TPE/KIX" }, { flightNo: "823", route: "KIX/TPE" },
      { flightNo: "824", route: "TPE/KIX" }, { flightNo: "825", route: "KIX/TPE" },
      { flightNo: "834", route: "TPE/UKB" }, { flightNo: "835", route: "UKB/TPE" },
      { flightNo: "838", route: "TPE/NGO" }, { flightNo: "839", route: "NGO/TPE" },
      { flightNo: "840", route: "TPE/FUK" }, { flightNo: "841", route: "FUK/TPE" },
      { flightNo: "842", route: "TPE/FUK" }, { flightNo: "843", route: "FUK/TPE" },
      { flightNo: "846", route: "TPE/KMJ" }, { flightNo: "847", route: "KMJ/TPE" },
      { flightNo: "850", route: "TPE/CTS" }, { flightNo: "851", route: "CTS/TPE" },
      { flightNo: "860", route: "TPE/HKD" }, { flightNo: "861", route: "HKD/TPE" },
      { flightNo: "862", route: "TPE/SDJ" }, { flightNo: "863", route: "SDJ/TPE" },
      { flightNo: "870", route: "TPE/OKA" }, { flightNo: "871", route: "OKA/TPE" },
      { flightNo: "886", route: "TPE/SHI" }, { flightNo: "887", route: "SHI/TPE" },
      { flightNo: "900", route: "TPE/PUS" }, { flightNo: "901", route: "PUS/TPE" },
      { flightNo: "902", route: "TPE/PUS" }, { flightNo: "903", route: "PUS/TPE" },
      { flightNo: "1800", route: "TPE/NRT" }, { flightNo: "1801", route: "NRT/TPE" },
      { flightNo: "1834", route: "TPE/UKB" }, { flightNo: "1835", route: "UKB/TPE" },
      { flightNo: "1838", route: "TPE/NGO" }, { flightNo: "1839", route: "NGO/TPE" }
  ]},
  { region: "港澳航線", flights: [
      { flightNo: "201", route: "TPE/MFM" }, { flightNo: "202", route: "MFM/TPE" },
      { flightNo: "205", route: "TPE/MFM" }, { flightNo: "206", route: "MFM/TPE" },
      { flightNo: "233", route: "TPE/HKG" }, { flightNo: "234", route: "HKG/TPE" },
      { flightNo: "235", route: "TPE/HKG" }, { flightNo: "236", route: "HKG/TPE" },
      { flightNo: "329", route: "RMQ/MFM" }, { flightNo: "330", route: "MFM/RMQ" },
      { flightNo: "331", route: "RMQ/MFM" }, { flightNo: "332", route: "MFM/RMQ" },
      { flightNo: "1233", route: "TPE/HKG" }, { flightNo: "1234", route: "HKG/TPE" },
      { flightNo: "3201", route: "TPE/MFM" }
  ]},
  { region: "東南亞航線", flights: [
      { flightNo: "703", route: "TPE/DAD" }, { flightNo: "704", route: "DAD/TPE" },
      { flightNo: "705", route: "TPE/PQC" }, { flightNo: "706", route: "PQC/TPE" },
      { flightNo: "711", route: "TPE/SGN" }, { flightNo: "712", route: "SGN/TPE" },
      { flightNo: "713", route: "TPE/SGN" }, { flightNo: "714", route: "SGN/TPE" },
      { flightNo: "715", route: "TPE/HAN" }, { flightNo: "716", route: "HAN/TPE" },
      { flightNo: "725", route: "TPE/KUL" }, { flightNo: "726", route: "KUL/TPE" },
      { flightNo: "741", route: "TPE/BKK" }, { flightNo: "742", route: "BKK/TPE" },
      { flightNo: "745", route: "TPE/BKK" }, { flightNo: "746", route: "BKK/TPE" },
      { flightNo: "751", route: "TPE/CNX" }, { flightNo: "752", route: "CNX/TPE" },
      { flightNo: "761", route: "TPE/CGK" }, { flightNo: "762", route: "CGK/TPE" },
      { flightNo: "765", route: "TPE/DPS" }, { flightNo: "766", route: "DPS/TPE" },
      { flightNo: "771", route: "TPE/SIN" }, { flightNo: "772", route: "SIN/TPE" },
      { flightNo: "781", route: "TPE/CEB" }, { flightNo: "782", route: "CEB/TPE" },
      { flightNo: "783", route: "TPE/CEB" }, { flightNo: "784", route: "CEB/TPE" },
      { flightNo: "785", route: "TPE/MNL" }, { flightNo: "786", route: "MNL/TPE" },
      { flightNo: "789", route: "TPE/CRK" }, { flightNo: "790", route: "CRK/TPE" },
      { flightNo: "791", route: "TPE/CRK" }, { flightNo: "792", route: "CRK/TPE" },
      { flightNo: "1703", route: "TPE/DAD" }, { flightNo: "1704", route: "DAD/TPE" },
      { flightNo: "1711", route: "TPE/SGN" }, { flightNo: "1712", route: "SGN/TPE" },
      { flightNo: "1751", route: "TPE/CNX" }, { flightNo: "1752", route: "CNX/TPE" },
      { flightNo: "1761", route: "TPE/CGK" }, { flightNo: "1762", route: "CGK/TPE" }
  ]},
  { region: "北美航線", flights: [
      { flightNo: "001", route: "LAX/TPE" }, { flightNo: "002", route: "TPE/LAX" },
      { flightNo: "009", route: "ONT/TPE" }, { flightNo: "010", route: "TPE/ONT" },
      { flightNo: "011", route: "SFO/TPE" }, { flightNo: "012", route: "TPE/SFO" },
      { flightNo: "025", route: "PHX/TPE" }, { flightNo: "026", route: "TPE/PHX" },
      { flightNo: "031", route: "SEA/TPE" }, { flightNo: "032", route: "TPE/SEA" }
  ]},
  { region: "歐洲航線", flights: [
      { flightNo: "101", route: "TPE/PRG" }, { flightNo: "102", route: "PRG/TPE" }
  ]}
];
// <<< FLIGHTGROUPS AUTO-GENERATED
window.flights = flightGroups.flatMap(group => group.flights);

// ❄️ 高度修正基礎數據
let altimetryRows = [
  { id: 'msa', label: 'MSA', altitude: '', isCustom: false },
  { id: 'iaf', label: 'IAF', altitude: '', isCustom: false },
  { id: 'if', label: 'IF', altitude: '', isCustom: false },
  { id: 'int', label: 'Intercept', altitude: '', isCustom: false },
  { id: 'faf', label: 'FAF/FAP', altitude: '', isCustom: false },
  { id: 'da', label: 'DA/MDA', altitude: '', isCustom: false },
  { id: 'maa', label: 'MAA', altitude: '', isCustom: false },
  { id: 'eo', label: 'EO ACC', altitude: '', isCustom: false }
];

// ==========================================
// 🌍 全域共用：氣象特徵與解析工具 (Global Weather Tools)
// ==========================================
function getWeatherEmojis(text) {
  if (!text) return '';
  let emojis = [];
  const tokens = text.split(/\s+/);
  
  let hasTSWS = false; let hasRA = false; let hasSN = false; let hasGust = false;
  const tsRegex = /^[+-]?(?:VC)?TS(?:RA|SN|GR|GS|DZ|PL)?$|^RETS$/;
  const raRegex = /^[+-]?(?:VC)?(?:SH|TS|FZ)?RA$|^RERA$/;
  const snRegex = /^[+-]?(?:VC)?(?:SH|TS|FZ|BL|DR|MI)?SN$|^RESN$/;

  for (let token of tokens) {
      if (token === 'WS' || /^WS\d{3}\//.test(token) || tsRegex.test(token)) hasTSWS = true;
      if (raRegex.test(token)) hasRA = true;
      if (snRegex.test(token)) hasSN = true;
      if (/G\d{2,}/.test(token) && (token.includes('KT') || token.includes('MPS') || token.includes('KMH'))) hasGust = true;
  }
  if (hasTSWS) emojis.push('🚨');
  if (hasRA) emojis.push('☔️');
  if (hasSN) emojis.push('☃️');
  if (hasGust) emojis.push('⚠️');

  return emojis.join(' ');
}

function parseWeatherElements(text, prevVis, prevCeil) {
  let vis = prevVis; let ceil = prevCeil;
  if (/\b(CAVOK|SKC|CLR|NSC)\b/.test(text)) {
      if (/\bCAVOK\b/.test(text)) vis = 10;
      ceil = 99999;
  }
  const metricMatch = text.match(/(?:\s|^)([0-9]{4})(?:NDV)?(?:\s|$)/);
  if (metricMatch) {
      const meters = parseInt(metricMatch[1], 10);
      vis = meters === 9999 ? 10 : meters / 1609.34;
  }
  const smMatch = text.match(/(?:\s|^)(P|M)?(\d+)?\s?(\d+\/\d+)?SM(?:\s|$)/);
  if (smMatch) {
      let val = 0;
      if (smMatch[2]) val += parseInt(smMatch[2], 10);
      if (smMatch[3]) {
          const [num, den] = smMatch[3].split('/');
          val += parseInt(num, 10) / parseInt(den, 10);
      }
      if (val === 0 && smMatch[1] === 'M') val = 0.25;
      if (val === 0 && smMatch[1] === 'P') val = 6.0;
      vis = val;
  }
  const cloudMatches = text.match(/(BKN|OVC|VV)(\d{3})/g);
  if (cloudMatches) {
      const bases = cloudMatches.map(c => parseInt(c.slice(3, 6), 10) * 100);
      ceil = Math.min(...bases);
  }
  return { vis, ceil };
}

function getFlightCategory(vis, ceil) {
  if (ceil < 500 || vis < 1) return "lifr";
  if (ceil < 1000 || vis < 3) return "ifr";
  if (ceil <= 3000 || vis <= 5) return "mvfr";
  return "vfr";
}

// 依時效回傳醒目色票徽章：≤30分綠 / 31-60分橘 / >60分紅（純色底，無 emoji）（mins 為數字，null/負值回空字串）
function ageBadgeHtml(mins) {
  if (mins == null || mins < 0) return "";
  const label = mins < 60 ? `${mins} 分鐘` : `${Math.floor(mins / 60)} 小時 ${mins % 60} 分`;
  let c;
  if (mins <= 30) c = { bg: '#dcfce7', fg: '#15803d', bd: '#86efac' };
  else if (mins <= 60) c = { bg: '#ffedd5', fg: '#c2410c', bd: '#fdba74' };
  else c = { bg: '#fee2e2', fg: '#b91c1c', bd: '#fca5a5' };
  return `<span style="display:inline-block; font-size:12px; font-weight:700; background:${c.bg}; color:${c.fg}; border:1px solid ${c.bd}; padding:3px 10px; border-radius:999px; white-space:nowrap; vertical-align:middle;">${label}</span>`;
}

// 從報文 DDHHMMZ 算出已發佈幾分鐘（回傳數字；無法解析回 null）
function calculateReportAge(rawText) {
  if (!rawText) return null;
  const match = rawText.match(/\b(\d{2})(\d{2})(\d{2})Z\b/);
  if (!match) return null;

  const repDay = parseInt(match[1], 10);
  const repHour = parseInt(match[2], 10);
  const repMin = parseInt(match[3], 10);

  const now = new Date();
  const currDay = now.getUTCDate();
  let targetMonth = now.getUTCMonth();
  let targetYear = now.getUTCFullYear();

  if (repDay > currDay + 5) {
      targetMonth -= 1;
      if (targetMonth < 0) {
          targetMonth = 11;
          targetYear -= 1;
      }
  }

  const reportDate = new Date(Date.UTC(targetYear, targetMonth, repDay, repHour, repMin));
  const diffMs = now.getTime() - reportDate.getTime();
  return Math.max(0, Math.floor(diffMs / 60000));
}

// ------------------------------------------
// 🚀 面板切換與生命週期管理
// ------------------------------------------
function cleanUpPanel() {
    if (typeof notamMapInstance !== 'undefined' && notamMapInstance !== null) {
        notamMapInstance.remove();
        notamMapInstance = null;
    }
    if (typeof curfewClockInterval !== 'undefined' && curfewClockInterval !== null) {
        clearInterval(curfewClockInterval);
        curfewClockInterval = null;
    }
    const oldScripts = document.querySelectorAll('.dynamic-script');
    oldScripts.forEach(script => script.remove());
}

function loadPage(pageUrl) {
    // 再次點選同一工具 → 收合關閉
    if (currentToolUrl === pageUrl) { closePanel(); return; }
    currentToolUrl = pageUrl;
    const displayArea = document.getElementById('content-display');
    cleanUpPanel();

    displayArea.innerHTML = '<div style="text-align: center; padding: 2em; color: #3c79ff; font-weight: bold;">讀取模組中 (Loading)...</div>';

    fetch(pageUrl)
        .then(response => {
            if (!response.ok) throw new Error('網路回應異常');
            return response.text();
        })
        .then(html => {
            displayArea.innerHTML = html;

            const scripts = displayArea.querySelectorAll('script');
            scripts.forEach(oldScript => {
                const newScript = document.createElement('script');
                newScript.className = 'dynamic-script'; 
                Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                newScript.appendChild(document.createTextNode(oldScript.innerHTML));
                oldScript.parentNode.replaceChild(newScript, oldScript);
            });

            if (pageUrl.includes('curfew.html')) {
                initCurfewCalculator(); 
            } 
            else if (pageUrl.includes('altimetry.html')) {
                resetAltimetryCalculator(); 
                const resetAltBtn = document.getElementById("resetAltimetryBtn");
                if (resetAltBtn) resetAltBtn.onclick = resetAltimetryCalculator;
            }
            else if (pageUrl.includes('notam.html')) {
                initNotamRadar(); 
            }
            else if (pageUrl.includes('FIDS.html') || pageUrl.includes('TPE_Flight_Data_Link')) { 
                setTimeout(() => {
                    if (typeof initFIDS === 'function') initFIDS();
                }, 50);
            }
        })
        .catch(error => {
            console.error('Fetch 錯誤:', error);
            displayArea.innerHTML = '<div style="text-align: center; padding: 2em; color: #e74c3c; font-weight: bold;">載入失敗，請確認檔案路徑是否正確。</div>';
        });
}

// 以 iframe 載入「獨立完整工具」（自帶樣式/腳本，與本站隔離，避免 CSS/JS 衝突）
function loadFrame(pageUrl) {
    // 再次點選同一工具 → 收合關閉
    if (currentToolUrl === pageUrl) { closePanel(); return; }
    currentToolUrl = pageUrl;
    const displayArea = document.getElementById('content-display');
    cleanUpPanel();
    displayArea.innerHTML =
        '<iframe src="' + pageUrl + '" title="工具" loading="lazy" ' +
        'style="width:100%;height:85vh;border:0;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.06);"></iframe>';
}

function closePanel() {
    currentToolUrl = null;
    const displayArea = document.getElementById('content-display');
    cleanUpPanel();
    displayArea.innerHTML = '';
}

// ------------------------------------------
// 📋 總指揮中心與首頁模組初始化 (AppInit)
// ------------------------------------------
function setupChecklist(listId) {
    const list = document.getElementById(listId);
    if (!list) return;
    list.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
}

document.addEventListener("DOMContentLoaded", function () {
    setupChecklist("briefingChecklist1");
    setupChecklist("personalChecklist");
    initFlightSelect();
    initAviationMap();

    console.log("✈️ 簡報箱主核心系統已全面整合上線 (Core Engine Online)");
});

function refreshIframe(id) {
    const iframe = document.getElementById(id);
    if (iframe) iframe.src = iframe.src;
}

// ------------------------------------------
// 🌬️ Windy 氣象圖：一律用 HTML 內寫死的台灣中心 zoom 3 預設，不再做定位
// ------------------------------------------

function initFlightSelect() {
  const selectEl = document.getElementById("flightSelect");
  if (!selectEl) return;

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "-- 請選擇航班 --";
  selectEl.appendChild(defaultOption);

  flightGroups.forEach(group => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.region;
    group.flights
      .sort((a, b) => a.flightNo.localeCompare(b.flightNo, 'en', { numeric: true }))
      .forEach(item => {
        const opt = document.createElement("option");
        opt.value = item.flightNo;
        opt.textContent = `${item.flightNo}  (${item.route})`;
        optgroup.appendChild(opt);
      });
    selectEl.appendChild(optgroup);
  });

  selectEl.addEventListener("change", function() {
    const flightNo = selectEl.value;
    if (!flightNo) {
      const area = document.getElementById("turbliChartArea");
      if (area) area.style.display = "none";
      return;
    }
    loadTurbliChartsForFlight(flightNo);
  });
}

// ==========================================
// 🌪️ Turbli 湍流圖 — 選航班直接顯示今天 + 明天兩張圖
// ==========================================

// 台北時間今天 / 明天 (YYYY-MM-DD)
function turbliDatesTaipei() {
  // 用 Asia/Taipei 取目前日期
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit"
  });
  const today = fmt.format(new Date()); // YYYY-MM-DD
  const t = new Date();
  t.setUTCDate(t.getUTCDate() + 1);
  const tomorrow = fmt.format(t);
  return { today, tomorrow };
}

function formatAge(lastModified) {
  if (!lastModified) return "";
  const ageMs = Date.now() - new Date(lastModified).getTime();
  if (ageMs < 0) return "剛抓的";
  const min = Math.floor(ageMs / 60000);
  if (min < 1) return "剛抓的";
  if (min < 60) return `${min} 分鐘前抓的`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小時前抓的`;
  return `${Math.floor(hr/24)} 天前抓的`;
}

// turbli 官網單一航班網址（班號不補零，例如 JX-2 而非 JX-002；與預抓腳本一致）
function turbliLiveUrl(flight, date, route) {
  const fnum = /^\d+$/.test(flight) ? String(parseInt(flight, 10)) : flight;
  return `https://turbli.com/${route}/${date}/JX-${fnum}/`;
}

async function loadOneTurbliCell(cellEl, flight, date, route) {
  const dateEl = cellEl.querySelector(".turbli-cell-date");
  const ageEl = cellEl.querySelector(".turbli-cell-age");
  const body = cellEl.querySelector(".turbli-cell-body");

  if (dateEl) dateEl.textContent = date;
  if (ageEl) ageEl.textContent = "";
  body.innerHTML = `<div class="turbli-cell-status loading">✈️ 載入中…</div>`;

  try {
    const res = await fetch(`chartcache/${flight}-${date}.png`, { cache: "default" });
    if (!res.ok) throw new Error("not-cached");
    const blob = await res.blob();
    const imgUrl = URL.createObjectURL(blob);

    body.innerHTML = "";
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = `JX-${flight} ${route} ${date} 湍流圖`;
    body.appendChild(img);

    const ageStr = formatAge(res.headers.get("Last-Modified"));
    if (ageEl) ageEl.textContent = ageStr;
  } catch (_) {
    // turbli 的 Cloudflare 目前 100% 硬擋 GitHub Actions 機房 IP，伺服器端已無法預抓此圖。
    // 退路：讓使用者用自己的瀏覽器（住宅 IP + 真瀏覽器，最容易通過 Cloudflare）即時開啟 turbli。
    const url = turbliLiveUrl(flight, date, route);
    body.innerHTML = `
      <div class="turbli-cell-status empty" style="display:flex; flex-direction:column; align-items:center; gap:8px; padding:14px 8px; text-align:center;">
        <span style="color:#64748b; font-size:13px; line-height:1.5;">⚠️ turbli 阻擋伺服器自動抓圖<br>目前僅能由你的裝置即時開啟</span>
        <a href="${url}" target="_blank" rel="noopener"
           style="display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border:2px solid #3c79ff; border-radius:8px; color:#3c79ff; font-weight:bold; font-size:13px; text-decoration:none; background:#fff;">
          🌐 即時開啟 turbli ↗
        </a>
        <span style="color:#94a3b8; font-size:11px;">點上方按鈕用你的瀏覽器查看即時亂流圖</span>
      </div>`;
    if (ageEl) ageEl.textContent = "";
  }
}

async function loadTurbliChartsForFlight(flightNo) {
  const area = document.getElementById("turbliChartArea");
  if (!area) return;
  const flight = window.flights.find(f => f.flightNo === flightNo);
  if (!flight) return;

  area.style.display = "grid";
  const { today, tomorrow } = turbliDatesTaipei();
  const todayCell = area.querySelector('[data-slot="today"]');
  const tomorrowCell = area.querySelector('[data-slot="tomorrow"]');

  // 兩張圖並行載入
  await Promise.all([
    loadOneTurbliCell(todayCell, flightNo, today, flight.route),
    loadOneTurbliCell(tomorrowCell, flightNo, tomorrow, flight.route),
  ]);
}

// ==========================================
// 🌍 首頁模組二：NOAA AWC 航空氣象儀表板 (機隊擴充版)
// ==========================================

function calculatePopupAtisAge(rawText) {
    if (!rawText || rawText.includes("無資料") || rawText.includes("失敗")) return "";
    const timeMatch = rawText.match(/\b(?:\d{2})?(\d{2})(\d{2})Z\b/);
    if (!timeMatch) return `<span style="font-size: 11px; background: #f1f5f9; color: #64748b; padding: 2px 8px; border-radius: 12px; font-weight: bold;">未知時間</span>`;

    const atisHr = parseInt(timeMatch[1], 10);
    const atisMin = parseInt(timeMatch[2], 10);
    
    const now = new Date();
    const currHr = now.getUTCHours();
    const currMin = now.getUTCMinutes();
    
    let atisTotalMins = atisHr * 60 + atisMin;
    let currTotalMins = currHr * 60 + currMin;
    
    // 跨 UTC 午夜：以 24 小時取餘數計算（例：ATIS 2130Z、現在 0010Z → 160 分鐘）
    let diffMins = ((currTotalMins - atisTotalMins) % 1440 + 1440) % 1440;
    if (diffMins > 1435) diffMins = 0; // ATIS 時間比本機時鐘快幾分鐘：視為剛發布
    
    if (diffMins > 720) return `<span style="font-size: 11px; background: #f1f5f9; color: #64748b; padding: 2px 8px; border-radius: 12px; font-weight: bold;">時效異常</span>`;
    
    return ageBadgeHtml(diffMins);
}

window.fetchPopupAtis = function(icao) {
    const container = document.getElementById(`popup-atis-container-${icao}`);
    if (!container) return;
    const contentBox = document.getElementById(`popup-atis-content-${icao}`);
    const btn = container.querySelector('button');

    btn.innerText = "🔄 正在建立資料鏈路 (Datalink)...";
    btn.disabled = true;
    btn.style.opacity = "0.7";

    const gasUrl = "https://script.google.com/macros/s/AKfycbwgSjLlF8GvVbBAdjkBdIQVDBYhdz5WIzbm8K8f4NAY5_s5cH0xxTf9J4Kv1cMceCPzMQ/exec"; 
    
    fetch(`${gasUrl}?icao=${icao}`)
      .then(response => {
        if (!response.ok) throw new Error("網路狀態異常");
        return response.json();
      })
      .then(data => {
        btn.style.display = "none";
        contentBox.style.display = "block";

        if (data.error) {
            contentBox.innerHTML = `<div style="color: #ef4444; font-weight: bold; text-align: center;">❌ ${data.error}</div>`;
            return;
        }

        const arrAgeBadge = calculatePopupAtisAge(data.arrival);
        const depAgeBadge = calculatePopupAtisAge(data.departure);

        contentBox.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="background-color: #f8fafc; border-left: 4px solid #3c79ff; padding: 10px; border-radius: 6px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                        <span style="font-weight: bold; color: #3c79ff; font-size: 13px;">📥 ARRIVAL ATIS</span>
                        ${arrAgeBadge}
                    </div>
                    <div class="raw-text" style="${MONOSPACE_FONT} font-size: 12.5px; padding: 0; background: transparent; border: none; white-space: pre-wrap; word-break: break-word;">${data.arrival || "無 Arrival 資料"}</div>
                </div>
                <div style="background-color: #f8fafc; border-left: 4px solid #e67e22; padding: 10px; border-radius: 6px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                        <span style="font-weight: bold; color: #e67e22; font-size: 13px;">🛫 DEPARTURE ATIS</span>
                        ${depAgeBadge}
                    </div>
                    <div class="raw-text" style="${MONOSPACE_FONT} font-size: 12.5px; padding: 0; background: transparent; border: none; white-space: pre-wrap; word-break: break-word;">${data.departure || "無 Departure 資料"}</div>
                </div>
            </div>
        `;
      })
      .catch(error => {
        btn.innerText = "❌ 通訊失敗，點擊重試";
        btn.disabled = false;
        btn.style.opacity = "1";
      });
};

// ------------------------------------------
// ✈️ 智慧時間與分類標籤產生器
// ------------------------------------------
function getAirportTimeHTML(lng) {
    // 🎨 Champagne Ivory：單列只顯示「當地時間（月/日 時:分:秒）+ 與 UTC 差異」。
    // UTC 已在置頂列常駐，這裡省略以節省上下空間；秒數由 updateWxLocalClock() 每秒更新。
    const offsetHours = Math.round(lng / 15);
    const sign = offsetHours >= 0 ? '+' : '';
    const MONO = "font-family:ui-monospace,'SF Mono',Menlo,monospace; font-variant-numeric:tabular-nums;";
    return `
        <div id="wx-localclock" data-off="${offsetHours}" style="display:flex; align-items:center; gap:10px; flex-wrap:nowrap; margin-bottom:12px; background:linear-gradient(#fdf9f1,#f5eddd); border:1px solid #e7dbc7; border-radius:11px; padding:9px 14px; box-shadow:0 1px 2px rgba(139,90,43,0.06); overflow-x:auto;">
            <span style="display:inline-flex; align-items:center; gap:5px; font-size:10px; letter-spacing:0.14em; text-transform:uppercase; color:#a07539; font-weight:800; white-space:nowrap; flex:0 0 auto;"><span style="color:#c19a5b;">✦</span> Local</span>
            <span class="wx-lc-time" style="${MONO} font-size:17px; font-weight:600; color:#3f2e20; letter-spacing:0.02em; white-space:nowrap; flex:0 0 auto;">--/-- --:--:--</span>
            <span style="${MONO} font-size:12px; font-weight:700; color:#a07539; white-space:nowrap; flex:0 0 auto; margin-left:auto;">UTC${sign}${offsetHours}</span>
        </div>
    `;
}

// ⏱️ 每秒更新機場面板的當地時鐘（含秒）。單一 sheet 開啟時才有元素，找不到就跳過。
function updateWxLocalClock() {
    const el = document.getElementById('wx-localclock');
    if (!el) return;
    const off = parseInt(el.getAttribute('data-off'), 10) || 0;
    const d = new Date(Date.now() + off * 3600 * 1000);
    const p2 = n => String(n).padStart(2, '0');
    const t = el.querySelector('.wx-lc-time');
    if (t) t.textContent = `${p2(d.getUTCMonth()+1)}/${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`;
}
if (!window._wxLocalClockTimer) window._wxLocalClockTimer = setInterval(updateWxLocalClock, 1000);

function getCategoryBadge(typeStr) {
    if (!typeStr) return '';
    let bgColor = '#94a3b8'; // 預設灰色
    let displayCat = '';

    // 優先順序: S > R > A > P/RF
    if (typeStr.includes('S')) { bgColor = '#f97316'; displayCat = 'S (Special)'; } // 橘色
    else if (typeStr.includes('R')) { bgColor = '#22c55e'; displayCat = 'R (Regular)'; } // 綠色
    else if (typeStr.includes('A')) { bgColor = '#3b82f6'; displayCat = 'A (Alternate)'; } // 藍色
    else if (typeStr.includes('P') || typeStr.includes('RF')) { bgColor = '#64748b'; displayCat = typeStr.includes('P') ? 'P (Provisional)' : 'RF (Refueling)'; } // 灰色

    if(!displayCat) return '';

    return `<span style="background:${bgColor}; color:white; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: bold; box-shadow: 0 1px 2px rgba(0,0,0,0.1);">分類: ${displayCat} [${typeStr}]</span>`;
}

// ------------------------------------------
// 🌤️ 開源氣象整合 (Open-Meteo) 輔助函數
// ------------------------------------------
function getWmoEmoji(code, isNight) {
    // 根據 WMO 天氣代碼返回對應 Emoji
    if (code === 0) return isNight ? '🌙' : '☀️';
    if (code === 1) return isNight ? '🌤️' : '🌤️'; 
    if (code === 2) return '⛅';
    if (code === 3) return '☁️';
    if ([45, 48].includes(code)) return '🌫️';
    if ([51, 53, 55, 56, 57].includes(code)) return '🌧️';
    if ([61, 63, 65, 66, 67].includes(code)) return '🌧️';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return '🌨️';
    if ([80, 81, 82].includes(code)) return '🌦️';
    if ([95, 96, 99].includes(code)) return '⛈️';
    return '❓';
}

window.fetchOpenMeteoForecast = async function(icao, lat, lng) {
    const container = document.getElementById(`os-weather-${icao}`);
    if (!container) return;

    if (!lat || !lng) {
        container.innerHTML = '<div style="font-size:12px; color:#ef4444; padding:8px; text-align:center;">無座標資訊，無法載入天氣</div>';
        return;
    }

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,weathercode&timezone=UTC&forecast_days=2`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('API Error');
        const data = await res.json();

        const now = new Date();
        const currentUtcHour = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), 0, 0));

        let startIndex = data.hourly.time.findIndex(t => new Date(t + "Z").getTime() >= currentUtcHour.getTime());
        if (startIndex === -1) startIndex = 0;

        let html = `<div style="display:flex; overflow-x:auto; gap:12px; padding:10px; background:#f8fafc; border-radius:6px; border:1px solid #e2e8f0; font-family: ui-monospace, 'SF Mono', Consolas, monospace; justify-content: space-between;">`;

        // 每 3 小時為間隔，總共 24 小時 (8 個節點)
        for (let i = 0; i <= 24; i += 3) {
            const idx = startIndex + i;
            if (idx >= data.hourly.time.length) break;

            const timeStr = data.hourly.time[idx]; 
            const dateObj = new Date(timeStr + "Z");
            const hh = String(dateObj.getUTCHours()).padStart(2, '0');
            const temp = Math.round(data.hourly.temperature_2m[idx]);
            const code = data.hourly.weathercode[idx];

            const isNight = (dateObj.getUTCHours() < 6 || dateObj.getUTCHours() >= 18);
            const emoji = getWmoEmoji(code, isNight);

            html += `
                <div style="display:flex; flex-direction:column; align-items:center; min-width:45px;">
                    <span style="font-size:11px; color:#64748b; font-weight:bold;">${hh}Z</span>
                    <span style="font-size:22px; margin:4px 0; text-shadow: 1px 1px 2px rgba(0,0,0,0.1);">${emoji}</span>
                    <span style="font-size:14px; font-weight:bold; color:#1e293b;">${temp}°C</span>
                </div>
            `;
        }
        html += `</div>`;
        container.innerHTML = html;

    } catch (e) {
        container.innerHTML = '<div style="font-size:12px; color:#ef4444; padding:8px; text-align:center;">開源天氣載入失敗</div>';
    }
};

// ------------------------------------------
// ⚠️ 原始電文重點字標紅（雷雨/CB/凍雨/陣風/低能見度）
// ------------------------------------------
// 天氣現象代碼（例 SHSN、-RA、+TSRA、VCSH、FZFG、BR、RERA）：整個代碼加醒目色塊
const WX_PH_RE = /^(RE)?(\+|-|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)+)?$/;
// 對飛航威脅較大的：雷暴、凍結類、冰雹／冰珠、強度 +、颮、漏斗雲、火山灰、沙／塵暴
const WX_PH_DANGER_RE = /TS|FZ|GR|GS|PL|SQ|FC|VA|SS|DS|^\+|^RE\+/;
function wxIsPhenomenon(tok) {
    if (tok.length < 2) return false;
    const m = tok.match(WX_PH_RE);
    if (!m) return false;
    // 必須有天氣現象本體；或是單獨的 TS／VCTS／VCSH（描述詞本身就是現象）
    return !!m[4] || m[3] === 'TS' || (m[2] === 'VC' && m[3] === 'SH');
}
function highlightWxToken(t) {
    let m;
    if (wxIsPhenomenon(t)) return `<span class="wx-ph${WX_PH_DANGER_RE.test(t) ? ' danger' : ''}" title="天氣現象">${t}</span>`;
    if ((m = t.match(/^(\d{3}|VRB)(\d{2,3})(G\d{2,3})(KT|MPS)$/))) return `${m[1]}${m[2]}<span class="wx-hl">${m[3]}</span>${m[4]}`;  // 陣風
    if ((m = t.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)$/))) return `${m[1]}${m[2]}<span class="wx-hl">${m[3]}</span>`;           // CB／TCU
    if (/^VV\d{3}$/.test(t)) return `<span class="wx-hl">${t}</span>`;                                                         // 垂直能見度
    if (/^WS(\d{3}\/\d{5,6}KT)?$/.test(t)) return `<span class="wx-hl">${t}</span>`;                                          // 風切
    if (/^[0-2]\d{3}$/.test(t)) return `<span class="wx-hl">${t}</span>`;                                                      // 能見度 <3000 m
    return t;
}
// 原始電文重點標示：天氣現象代碼用色塊（危險類紅、其他琥珀），陣風／CB／低能見度／VV／WS 標紅字
function highlightWxKeywords(raw) {
    if (!raw) return raw;
    return String(raw).split(/(\s+)/).map(t => /^\s*$/.test(t) ? t : highlightWxToken(t)).join('');
}

// ------------------------------------------
// 🗂️ 氣象內容大面板（取代原本錨在 marker 上的 Leaflet popup）
// 開：點 marker；關：點 ✕ 或地圖空白處（上方留了一條地圖）或 Esc
// ------------------------------------------
function openWxSheet(airport, rawMetarText, rawTafText) {
    const sheet = document.getElementById('wx-sheet');
    const body = document.getElementById('wx-sheet-body');
    if (!sheet || !body) return;
    window._wxSheetAirport = airport; // 記住目前開啟的機場，供「重新取得」用
    window._wxSheetMetar = rawMetarText || ''; window._wxSheetTaf = rawTafText || '';
    body.innerHTML = buildAirportPopupHtml(airport, rawMetarText, rawTafText);
    wxBindPanel(body, rawTafText);
    body.scrollTop = 0;
    sheet.classList.add('open');
    updateWxLocalClock(); // 立即填當地時鐘，不等下一個 setInterval tick
    // metar-taf.com 小工具：動態塞 <script> 才會執行（innerHTML 內的 script 不會跑）。
    // 附在 sheet body 內，下次開啟時 innerHTML 被覆蓋即自動清除，不會累積。
    try {
        const s = document.createElement('script');
        s.async = true; s.defer = true; s.crossOrigin = 'anonymous';
        s.src = `https://metar-taf.com/embed-js/${encodeURIComponent(airport.icao)}?layout=landscape&qnh=hPa&rh=rh&target=AbBgCGMQ`;
        body.appendChild(s);
    } catch (e) { /* 小工具載入失敗不影響其餘內容 */ }
    // 觸發開源氣象讀取（沿用原 popup 內的容器 id）
    setTimeout(() => window.fetchOpenMeteoForecast(airport.icao, airport.lat, airport.lng), 50);
}
window.closeWxSheet = function() {
    const sheet = document.getElementById('wx-sheet');
    if (sheet) sheet.classList.remove('open');
    // 徹底清掉面板內容（含 metar-taf widget、其 <style> 與動態 <script>），
    // 避免關閉後仍殘留造成的任何導航/捲動副作用；下次開啟會重建。
    const body = document.getElementById('wx-sheet-body');
    if (body) { body.innerHTML = ''; body.scrollTop = 0; }
    window._wxSheetAirport = null;
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.closeWxSheet(); });

// 🔄 只重新取得單一機場的 METAR/TAF（不重抓整個機隊，省時間與請求）
window.refetchAirportWx = async function(icao) {
    const airport = window._wxSheetAirport;
    if (!airport || airport.icao !== icao) return;
    const btn = document.getElementById('wx-refetch-btn-' + icao);
    // 面板先用快取報文秒開；這裡在背景向伺服器確認有沒有更新的報文
    if (btn) { btn.disabled = true; btn.textContent = '🔄 檢查最新報文…'; btn.style.opacity = '0.7'; btn.style.cursor = 'progress'; }
    const before = weatherCache[icao] ? weatherCache[icao].metar + '|' + weatherCache[icao].taf : '';
    try {
        const [metars, tafs] = await Promise.all([
            fetchBulkWeatherFast(icao, 'metar'),
            fetchBulkWeatherFast(icao, 'taf')
        ]);
        if (!weatherCache[icao]) weatherCache[icao] = { metar: "", taf: "" };
        const m = (metars || []).find(x => x.icaoId === icao) || (metars || [])[0];
        const t = (tafs || []).find(x => x.icaoId === icao) || (tafs || [])[0];
        if (m) weatherCache[icao].metar = m.rawOb || m.raw || weatherCache[icao].metar;
        if (t) weatherCache[icao].taf = t.rawTAF || t.raw || weatherCache[icao].taf;
        const changed = (weatherCache[icao].metar + '|' + weatherCache[icao].taf) !== before;
        if (changed) renderFleetMarkers(currentFleet, true); // 地圖卡片、總覽表同步更新
        // 使用者已關閉面板或改看別的機場 → 不要把面板拉回來
        const sheet = document.getElementById('wx-sheet');
        const stillOpen = sheet && sheet.classList.contains('open') && window._wxSheetAirport && window._wxSheetAirport.icao === icao;
        if (!stillOpen) return;
        const curBtn = document.getElementById('wx-refetch-btn-' + icao);
        if (changed) {
            // 有新報文才重畫面板，並保留捲動位置
            const body = document.getElementById('wx-sheet-body');
            const top = body ? body.scrollTop : 0;
            openWxSheet(airport, weatherCache[icao].metar, weatherCache[icao].taf);
            if (body) body.scrollTop = top;
            const nb = document.getElementById('wx-refetch-btn-' + icao);
            if (nb) { nb.textContent = '✓ 已更新為最新報文'; setTimeout(() => { if (nb.isConnected) nb.textContent = '🔄 重新取得'; }, 4000); }
        } else if (curBtn) {
            curBtn.disabled = false; curBtn.style.opacity = '1'; curBtn.style.cursor = 'pointer';
            curBtn.textContent = '✓ 已是最新';
            setTimeout(() => { if (curBtn.isConnected) curBtn.textContent = '🔄 重新取得'; }, 4000);
        }
    } catch (e) {
        console.warn('refetchAirportWx 失敗:', e);
        if (btn) { btn.disabled = false; btn.textContent = '⚠️ 重試'; btn.style.opacity = '1'; btn.style.cursor = 'pointer'; }
    }
};

// ------------------------------------------
// 🧭 TAF/METAR 解析 + 警戒條件（地圖卡片、機場面板、機隊總覽共用）
// ------------------------------------------
const WX_RANK = { VFR: 0, MVFR: 1, IFR: 2, LIFR: 3 };
const WX_CAT_COLOR = { VFR: '#27ae60', MVFR: '#2f80c7', IFR: '#d9473a', LIFR: '#8e44ad', UNK: '#95a5a6' };
const WX_MINS_DEFAULT = { ceil: 1000, vis: 3000, wind: 30, ts: true };
let WX_MINS = { ...WX_MINS_DEFAULT };
try { const s = JSON.parse(localStorage.getItem('wx-alert-lines') || 'null'); if (s) WX_MINS = { ...WX_MINS, ...s }; } catch (e) { /* 無痕模式等：用預設值 */ }

const wxPad = n => String(n).padStart(2, '0');
const wxEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// DD + HH(+MM) → Date（以現在的年月推算，跨月時往前/往後一個月）
function wxDayDate(dd, hh, mm = 0) {
    const now = new Date();
    let y = now.getUTCFullYear(), mo = now.getUTCMonth();
    const today = now.getUTCDate();
    if (dd - today > 15) mo -= 1; else if (today - dd > 15) mo += 1;
    return new Date(Date.UTC(y, mo, dd, hh, mm)); // HH=24 會自動進位到隔天 00Z
}
function wxTokens(raw) {
    // 美式能見度「1 1/2SM」併成一個 token
    return String(raw || '').replace(/\s+/g, ' ').trim().replace(/\b(\d) (\d\/\dSM)\b/g, '$1+$2').split(' ').filter(Boolean);
}
const WX_WX_RE = /^(\+|-|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|IC|PL|GR|GS|BR|FG|FU|VA|DU|SA|HZ|SQ|FC|SS|DS|UP){0,3}$/;
const WX_PHEN_RE = /(TS|DZ|RA|SN|SG|IC|PL|GR|GS|BR|FG|FU|VA|DU|SA|HZ|SQ|FC|SS|DS|UP)/;

// 解析一組天氣要素（METAR 本體或 TAF 的一個分組）。沒出現的欄位保持 null，方便 BECMG/TEMPO 疊加
function wxParseGroup(tokens) {
    const s = { wind: null, vis: null, clouds: null, wx: null };
    for (const tk of tokens) {
        let m;
        if ((m = tk.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/))) {
            const f = m[4] === 'MPS' ? 1.944 : 1;
            s.wind = { dir: m[1] === 'VRB' ? null : +m[1], spd: Math.round(+m[2] * f), gust: m[3] ? Math.round(+m[3] * f) : null };
            continue;
        }
        if (tk === 'CAVOK') { s.vis = 9999; s.clouds = []; s.wx = []; continue; }
        if ((m = tk.match(/^(\d{4})(NDV)?$/))) { if (s.vis == null) s.vis = +m[1]; continue; }
        if ((m = tk.match(/^(P|M)?(\d+)?\+?(?:(\d)\/(\d))?SM$/)) && (m[2] || m[3])) {
            const mi = (m[2] ? +m[2] : 0) + (m[3] ? +m[3] / +m[4] : 0);
            const meters = Math.round(mi * 1609);
            if (s.vis == null) s.vis = (m[1] === 'P' || meters >= 9999) ? 9999 : meters;
            continue;
        }
        if ((m = tk.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU|\/\/\/)?$/))) { (s.clouds = s.clouds || []).push({ cov: m[1], h: +m[2] * 100, type: (m[3] === 'CB' || m[3] === 'TCU') ? m[3] : '' }); continue; }
        if (/^(NSC|SKC|CLR|NCD)$/.test(tk)) { s.clouds = []; continue; }
        if (tk === 'NSW') { s.wx = []; continue; }
        if (WX_WX_RE.test(tk) && WX_PHEN_RE.test(tk)) { (s.wx = s.wx || []).push(tk); }
    }
    return s;
}
const wxMerge = (base, g) => ({
    wind: g.wind || (base && base.wind) || null,
    vis: g.vis != null ? g.vis : (base ? base.vis : null),
    clouds: g.clouds != null ? g.clouds : (base ? base.clouds : null),
    wx: g.wx != null ? g.wx : ((base && base.wx) || [])
});
const wxCeil = st => { const c = ((st && st.clouds) || []).filter(c => /BKN|OVC|VV/.test(c.cov)); return c.length ? Math.min(...c.map(c => c.h)) : 99999; };
const wxHasTS = st => ((st && st.wx) || []).some(w => w.includes('TS'));
function wxCat(st) {
    if (!st) return 'UNK';
    const c = wxCeil(st), v = st.vis == null ? 9999 : st.vis;
    if (c < 500 || v < 1600) return 'LIFR';
    if (c < 1000 || v < 4800) return 'IFR';
    if (c <= 3000 || v <= 8000) return 'MVFR';
    return 'VFR';
}
// 回傳「觸發警戒」的原因陣列（空陣列＝未觸發）
function wxAlerts(st) {
    if (!st) return [];
    const r = [], c = wxCeil(st), v = st.vis == null ? 9999 : st.vis, w = st.wind ? (st.wind.gust || st.wind.spd) : 0;
    if (c < WX_MINS.ceil) r.push(`雲幕 ${c}'`);
    if (v < WX_MINS.vis) r.push(`能見度 ${v} m`);
    if (w > WX_MINS.wind) r.push(`${st.wind.gust ? '陣風' : '風速'} ${w} kt`);
    if (WX_MINS.ts && wxHasTS(st)) r.push('雷雨');
    return r;
}

function wxParseMetar(raw) {
    const tk = wxTokens(raw);
    let i = tk.findIndex(t => /^\d{6}Z$/.test(t));
    i = i < 0 ? 0 : i + 1;
    const body = [];
    for (; i < tk.length; i++) { if (/^(RMK|TEMPO|BECMG|NOSIG)$/.test(tk[i])) break; body.push(tk[i]); }
    const st = wxParseGroup(body); st.wx = st.wx || [];
    return st;
}

function wxParseTaf(raw) {
    if (!raw) return null;
    try {
        const tk = wxTokens(raw);
        const vi = tk.findIndex(t => /^\d{4}\/\d{4}$/.test(t));
        if (vi < 0) return null;
        const dh = s => wxDayDate(+s.slice(0, 2), +s.slice(2, 4));
        const issuedTok = tk.slice(0, vi).find(t => /^\d{6}Z$/.test(t));
        const issued = issuedTok ? wxDayDate(+issuedTok.slice(0, 2), +issuedTok.slice(2, 4), +issuedTok.slice(4, 6)) : null;
        const [vs, ve] = tk[vi].split('/').map(dh);
        if (!(ve > vs)) return null;
        const head = tk.slice(0, vi + 1).join(' ');
        const groups = [];
        let cur = { type: 'BASE', start: vs, end: ve, words: [] };
        for (let i = vi + 1; i < tk.length; i++) {
            const t = tk[i]; let m;
            if (t === 'RMK') break;
            if ((m = t.match(/^FM(\d{2})(\d{2})(\d{2})$/))) { groups.push(cur); cur = { type: 'FM', start: wxDayDate(+m[1], +m[2], +m[3]), end: ve, words: [t] }; continue; }
            if (/^PROB\d{2}$/.test(t)) {
                groups.push(cur); cur = { type: t, words: [t] };
                if (tk[i + 1] === 'TEMPO') { cur.type += ' TEMPO'; cur.words.push(tk[++i]); }
                if (/^\d{4}\/\d{4}$/.test(tk[i + 1] || '')) { const p = tk[++i]; cur.words.push(p); [cur.start, cur.end] = p.split('/').map(dh); }
                continue;
            }
            if (t === 'BECMG' || t === 'TEMPO' || t === 'INTER') {
                groups.push(cur); cur = { type: t === 'INTER' ? 'TEMPO' : t, words: [t] };
                if (/^\d{4}\/\d{4}$/.test(tk[i + 1] || '')) { const p = tk[++i]; cur.words.push(p); [cur.start, cur.end] = p.split('/').map(dh); }
                continue;
            }
            cur.words.push(t);
        }
        groups.push(cur);
        const valid = groups.filter(g => g.start && g.end);
        valid.forEach((g, k) => {
            g.st = wxParseGroup(g.words);
            if (g.type === 'FM') { const nx = valid.slice(k + 1).find(x => x.type === 'FM'); if (nx) g.end = nx.start; }
        });
        // 每組「有效狀態」：FM/BASE 為完整狀態，BECMG/TEMPO 疊在當時的主要情況上
        let prevailing = null;
        valid.forEach(g => {
            g.eff = (g.type === 'BASE' || g.type === 'FM') ? { ...g.st, wx: g.st.wx || [] } : wxMerge(prevailing, g.st);
            if (!/TEMPO|PROB/.test(g.type)) prevailing = g.eff;
        });
        // 逐小時：主要情況（BASE/FM/BECMG）與暫時情況（TEMPO/PROB，取最差）
        const hours = [];
        for (let t = vs.getTime(); t < ve.getTime(); t += 3600e3) {
            let st = null;
            for (const g of valid) {
                if (g.type === 'BASE') st = g.eff;
                else if ((g.type === 'FM' || g.type === 'BECMG') && t >= g.start.getTime()) st = g.type === 'FM' ? g.eff : wxMerge(st, g.st);
            }
            let tempo = null, tempoType = null;
            for (const g of valid) {
                if (/TEMPO|PROB/.test(g.type) && t >= g.start.getTime() && t < g.end.getTime()) {
                    const ts = wxMerge(st, g.st);
                    if (!tempo || WX_RANK[wxCat(ts)] > WX_RANK[wxCat(tempo)] || wxAlerts(ts).length > wxAlerts(tempo).length) { tempo = ts; tempoType = g.type; }
                }
            }
            hours.push({ t: new Date(t), st, tempo, tempoType });
        }
        return { head, issued, vs, ve, groups: valid, hours };
    } catch (e) {
        console.warn('TAF 解析失敗:', e, raw);
        return null;
    }
}

// 一個機場的完整分析（地圖卡片、面板、總覽表共用）
function wxAnalyze(rawMetar, rawTaf) {
    const nowT = Date.now();
    const m = rawMetar ? wxParseMetar(rawMetar) : null;
    const t = wxParseTaf(rawTaf);
    const a = { m, t, cat: m ? wxCat(m) : 'UNK', mAlerts: m ? wxAlerts(m) : [], ts: m ? wxHasTS(m) : false,
                ageMin: rawMetar ? calculateReportAge(rawMetar) : null, worst: { cat: 'VFR', at: null, tempo: false }, fails: [] };
    if (t) {
        t.hours.filter(h => h.t.getTime() + 3600e3 > nowT && h.t.getTime() < nowT + 12 * 3600e3).forEach(h => {
            [[h.st, false], [h.tempo, true]].forEach(([st, isT]) => {
                if (st && WX_RANK[wxCat(st)] > WX_RANK[a.worst.cat]) a.worst = { cat: wxCat(st), at: h.t, tempo: isT };
            });
        });
        // 未來觸發警戒的時段（連續同原因的小時合併）
        t.hours.forEach(h => {
            if (h.t.getTime() + 3600e3 <= nowT) return;
            const r1 = wxAlerts(h.st), r2 = h.tempo ? wxAlerts(h.tempo) : [];
            const r = r1.length ? r1 : r2, isT = !r1.length && r2.length > 0;
            if (!r.length) return;
            const key = r.join('、') + (isT ? '|T' : ''), last = a.fails[a.fails.length - 1];
            const end = new Date(h.t.getTime() + 3600e3);
            if (last && last.key === key && last.end.getTime() === h.t.getTime()) last.end = end;
            else a.fails.push({ key, why: r.join('、'), tempo: isT, start: h.t, end });
        });
    }
    a.score = (WX_RANK[a.cat] ?? -1) * 10 + (a.mAlerts.length ? 25 : 0) + WX_RANK[a.worst.cat] * 3 + (a.fails.length ? 5 : 0) + (a.ts ? 4 : 0);
    return a;
}

// ---------- 顯示用格式 ----------
const wxZ = d => wxPad(d.getUTCHours()) + 'Z';
const wxZRange = (a, b) => `${wxPad(a.getUTCHours())}–${wxPad(b.getUTCHours())}Z`;
const wxFmtVis = v => v == null ? '—' : v >= 9999 ? '10 km+' : `${v} m`;
function wxFmtCeil(st) {
    const c = ((st && st.clouds) || []).filter(c => /BKN|OVC|VV/.test(c.cov));
    if (!c.length) return '無雲幕';
    const lo = c.reduce((x, y) => (x.h <= y.h ? x : y));
    return `${lo.cov} ${lo.h}'${lo.type ? ' ' + lo.type : ''}`;
}
const wxFmtWind = w => !w ? '—' : `${w.dir == null ? 'VRB' : String(w.dir).padStart(3, '0') + '°'} ${w.spd}${w.gust ? 'G' + w.gust : ''} kt`;
function wxSummary(st) {
    if (!st) return '—';
    const cb = (st.clouds || []).find(c => c.type);
    const ceil = wxFmtCeil(st);
    return [wxFmtVis(st.vis), ceil + (cb && !ceil.includes(cb.type) ? ` · ${cb.cov} ${cb.h}' ${cb.type}` : ''), wxFmtWind(st.wind), (st.wx || []).join(' ')].filter(Boolean).join(' · ');
}
const wxBadge = (cat, extra = '') => `<span class="wx-badge" style="background:${WX_CAT_COLOR[cat] || WX_CAT_COLOR.UNK}">${cat}${extra}</span>`;
function wxArrow(w) {
    if (!w || w.dir == null) return '<svg class="wx-arrow" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    return `<svg class="wx-arrow" viewBox="0 0 12 12" aria-hidden="true" style="transform:rotate(${w.dir + 180}deg)"><path d="M6 1 L10 10 L6 7.6 L2 10 Z" fill="currentColor"/></svg>`;
}
function wxAgeChip(mins) {
    if (mins == null) return '';
    const cls = mins <= 30 ? 'fresh' : mins <= 60 ? 'mid' : 'old';
    const txt = mins < 60 ? `${mins} 分鐘前` : `${Math.floor(mins / 60)} 小時 ${mins % 60} 分前`;
    return `<span class="wx-age ${cls}">${txt}</span>`;
}
function wxVerdictHtml(a) {
    if (!a.m && !a.t) return '';
    if (!a.fails.length && !a.mAlerts.length) {
        const until = a.t ? `TAF 至 ${wxPad(a.t.ve.getUTCDate())}日 ${wxZ(a.t.ve)} 都未觸發警戒` : '（無 TAF，只判斷 METAR）';
        return `<div class="wx-verdict ok"><span>✓</span><div><b>未觸發警戒</b>${until}</div></div>`;
    }
    const cur = a.mAlerts.length ? `現在 METAR：${a.mAlerts.join('、')}` : '';
    const list = a.fails.slice(0, 3).map(f => `${f.tempo ? 'TEMPO ' : ''}${wxZRange(f.start, f.end)}：${f.why}`).join('<br>');
    return `<div class="wx-verdict bad"><span>⚠️</span><div><b>觸發警戒</b>${[cur, list].filter(Boolean).join('<br>')}</div></div>`;
}
// 時間軸主色條：只畫主要情況（起始／FM／BECMG）
function wxTimelineSegs(hours) {
    return hours.map(h => `<div class="wx-tl-seg" style="background:${WX_CAT_COLOR[wxCat(h.st)]}"></div>`).join('');
}
// 時間軸上排：TEMPO／PROB 各自一塊斜線色塊（顏色＝該時段可能的等級），重疊時往上疊一排
function wxTempoLanes(t) {
    const t0 = t.vs.getTime(), span = t.ve.getTime() - t0;
    const pct = x => Math.max(0, Math.min(100, (x - t0) / span * 100));
    const lanes = []; // 每排記錄最後結束時間
    const blocks = t.groups.filter(g => /TEMPO|PROB/.test(g.type)).map(g => {
        const s = g.start.getTime(), e = g.end.getTime();
        let lane = lanes.findIndex(end => end <= s);
        if (lane < 0) { lane = lanes.length; lanes.push(e); } else lanes[lane] = e;
        const cat = wxCat(g.eff), al = wxAlerts(g.eff);
        const label = g.type.replace(' TEMPO', '');
        const left = pct(s), width = Math.max(pct(e) - left, 0.5);
        return `<div class="wx-tempo-blk" style="left:${left}%;width:${width}%;top:${lane * 24}px;--c:${WX_CAT_COLOR[cat]}" title="${g.type} ${wxZRange(g.start, g.end)}：${cat}${al.length ? '，觸發警戒：' + al.join('、') : ''}"><span>${label}</span></div>`;
    });
    if (!blocks.length) return '';
    return `<div class="wx-tempo-lanes" style="height:${lanes.length * 24}px">${blocks.join('')}</div>`;
}

// ------------------------------------------
// ✈️ 機場面板內容：摘要 + 可拖動的 TAF 時間軸 + 預報分組 + 原始 TAF + D-ATIS
// ------------------------------------------
function buildAirportPopupHtml(airport, rawMetarText, rawTafText) {
    const a = wxAnalyze(rawMetarText, rawTafText);
    const m = a.m;
    const timeHtml = airport.lng ? getAirportTimeHTML(airport.lng) : '';
    const fleetBadgeHtml = airport.type ? getCategoryBadge(airport.type) : '';
    const low = (cond) => cond ? ' low' : '';
    const statsHtml = m ? `
        <div class="wx-stats">
            <div><div class="lb">風 ${wxArrow(m.wind)}</div><div class="v${low(m.wind && (m.wind.gust || m.wind.spd) > WX_MINS.wind)}">${wxFmtWind(m.wind)}</div></div>
            <div><div class="lb">雲幕</div><div class="v${low(wxCeil(m) < WX_MINS.ceil)}">${wxFmtCeil(m)}</div></div>
            <div><div class="lb">能見度</div><div class="v${low((m.vis ?? 9999) < WX_MINS.vis)}">${wxFmtVis(m.vis)}</div></div>
        </div>` : '';

    let tafHtml;
    if (a.t) {
        const t = a.t, N = t.hours.length, t0 = t.vs.getTime();
        const tp = x => Math.max(0, Math.min(100, (x - t0) / (N * 3600e3) * 100));
        const nowPct = tp(Date.now());
        let ruler = '';
        t.hours.forEach((h, k) => { const p = k / N * 100; if (h.t.getUTCHours() % 6 === 0 && k > 0 && Math.abs(p - nowPct) > 7) ruler += `<span style="left:${p}%">${wxZ(h.t)}</span>`; });
        if (nowPct > 0 && nowPct < 100) ruler += `<span class="now" style="left:${nowPct}%">現在</span>`;
        const minBars = a.fails.map(f => `<i style="left:${tp(f.start.getTime())}%;width:${tp(f.end.getTime()) - tp(f.start.getTime())}%"></i>`).join('');
        const label = { BASE: '起始', FM: 'FM', BECMG: 'BECMG', TEMPO: 'TEMPO' };
        const groupsHtml = t.groups.map((g, i) => {
            const c = wxCat(g.eff), al = wxAlerts(g.eff);
            const range = g.type === 'FM' ? `${wxZ(g.start)} 起` : wxZRange(g.start, g.end);
            return `<div class="wx-grp" data-i="${i}"><div class="k">${label[g.type] || g.type}<small>${range}</small></div>
                <div><div class="sum">${wxBadge(c)}${wxSummary(g.eff)}</div>
                ${al.length ? `<div class="why">⚠️ 觸發警戒：${al.join('、')}</div>` : ''}
                <div class="rw">${highlightWxKeywords(wxEsc(g.words.join(' ')))}</div></div></div>`;
        }).join('');
        const tafLines = wxEsc(rawTafText).replace(/\s+/g, ' ').replace(/\s(BECMG|TEMPO|INTER|FM\d{6}|PROB\d{2})/g, '\n$1').split('\n')
            .map(l => `<div>${highlightWxKeywords(l)}</div>`).join('');
        const issued = t.issued ? `發布 ${wxPad(t.issued.getUTCDate())}日 ${wxPad(t.issued.getUTCHours())}${wxPad(t.issued.getUTCMinutes())}Z · ` : '';
        tafHtml = `
        <div class="wx-scrub">
            <div class="wx-sub-h"><span>TAF 趨勢</span><span class="hint">← 左右滑動選時間 →</span></div>
            <div class="wx-scrub-read" aria-live="polite"></div>
            <div class="wx-scrub-track" tabindex="0" role="slider" aria-label="選擇 TAF 時間" aria-valuemin="0" aria-valuemax="${N - 1}">
                ${wxTempoLanes(t)}
                <div class="wx-tl-bar">${wxTimelineSegs(t.hours)}${nowPct > 0 && nowPct < 100 ? `<div class="wx-tl-now" style="left:${nowPct}%"></div>` : ''}</div>
                <div class="wx-scrub-cursor"></div>
            </div>
            <div class="wx-tl-mins">${minBars}</div>
            <div class="wx-tl-ruler">${ruler}</div>
            <div class="wx-tl-key"><span><i class="hatch" style="--c:${WX_CAT_COLOR.IFR}"></i>上排斜線＝TEMPO／PROB（顏色＝可能的等級）</span><span><i class="red"></i>紅線＝觸發警戒</span></div>
        </div>
        <div class="wx-sub-h"><span>預報分組</span><span class="hint">${issued}有底色＝選取時間生效中 ${wxAgeChip(calculateReportAge(rawTafText))}</span></div>
        <div class="wx-groups">${groupsHtml}</div>
        <div class="wx-sub-h"><span>原始 TAF</span></div>
        <div class="wx-taf-lines">${tafLines}</div>`;
    } else {
        tafHtml = `<div class="wx-sub-h"><span>TAF</span></div>
        <div class="wx-taf-lines">${rawTafText ? highlightWxKeywords(wxEsc(rawTafText)) : '目前無有效或無法載入 TAF 報文'}</div>`;
    }

    return `
    <div class="weather-popup wx-panel">
        <div class="wx-top">
            <span class="icao">${airport.icao}</span>${wxBadge(a.cat)}${a.ts ? `<span class="wx-badge" style="background:${WX_CAT_COLOR.IFR}">⚡ TS</span>` : ''}
            <span class="name">${wxEsc(airport.name)}</span>
            <span class="sp"></span>${wxAgeChip(a.ageMin)}
            <button id="wx-refetch-btn-${airport.icao}" class="wx-refetch" onclick="refetchAirportWx('${airport.icao}')" title="只重新取得此機場的 METAR/TAF（不會重抓全機隊）">🔄 重新取得</button>
        </div>
        ${fleetBadgeHtml ? `<div>${fleetBadgeHtml}</div>` : ''}
        ${timeHtml}
        ${statsHtml}
        <div class="wx-raw">${rawMetarText ? highlightWxKeywords(wxEsc(rawMetarText)) : '目前無有效或無法載入 METAR 報文'}</div>
        ${wxVerdictHtml(a)}
        ${tafHtml}
        <div class="data-block" id="popup-atis-container-${airport.icao}" style="border-bottom: none; margin: 4px 0 0;">
            <button class="btn-outline" style="width: 100%; margin: 0; padding: 8px; border: 1px solid #3c79ff; color: #3c79ff; border-radius: 8px; background: #ebf5ff; cursor: pointer; font-weight: bold;" onclick="fetchPopupAtis('${airport.icao}')">
                📻 獲取 ${airport.icao} 即時 D-ATIS
            </button>
            <div id="popup-atis-content-${airport.icao}" style="display: none; margin-top: 10px;"></div>
        </div>

        <div class="mt-embed" style="margin: 4px 0 0;">
            <a id="metartaf-AbBgCGMQ"
               style="display:block; width:100%; max-width:320px; margin:0 auto; font-size:14px; font-weight:500; color:#4a3627; text-decoration:none; cursor:default;">METAR ${airport.icao}</a>
            <div style="text-align:center; margin-top:4px;">
                <a href="https://metar-taf.com/metar/${airport.icao}" target="_blank" rel="noopener noreferrer" style="font-size:11px; color:#a9a093; text-decoration:none;">metar-taf.com 完整報告 ↗</a>
            </div>
        </div>

        <div id="os-weather-${airport.icao}" style="margin: 12px 0 15px;">
            <div style="font-size:12px; color:#64748b; padding:8px; background:#f8fafc; border-radius:6px; border:1px solid #e2e8f0; text-align:center;">⏳ 正在擷取開源氣象資料...</div>
        </div>

        <div class="data-block" style="border-bottom: none; margin-top: 15px; border-top: 2px dashed #e2e8f0; padding-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <span style="color: #8e44ad; font-size: 13.5px; font-weight: bold;">🕒 歷史氣象 (過去 24 小時)</span>
                <button class="btn-outline" style="border: none; background-color: #8e44ad; color: white; padding: 5px 12px; font-size: 12px; margin: 0; border-radius: 6px; cursor: pointer; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" onclick="fetchHistoryMetarPopup('${airport.icao}')">
                    載入紀錄
                </button>
            </div>
            <div id="history-metar-container-${airport.icao}" class="custom-scrollbar" style="max-height: 250px; overflow-y: auto; display: none; padding-right: 5px; margin-top: 10px;">
                <div style="text-align: center; color: #94a3b8; font-size: 0.9em; padding: 10px;">資料載入中...</div>
            </div>
        </div>
    </div>
    `;
}

// 面板放進 DOM 後：綁定 TAF 時間軸的拖動／點選／方向鍵
function wxBindPanel(root, rawTafText) {
    const track = root.querySelector('.wx-scrub-track');
    if (!track) return;
    const t = wxParseTaf(rawTafText);
    if (!t) return;
    const hrs = t.hours, N = hrs.length;
    const cursor = root.querySelector('.wx-scrub-cursor'), read = root.querySelector('.wx-scrub-read');
    const grpEls = [...root.querySelectorAll('.wx-grp')];
    const nowT = Date.now();
    let idx = hrs.findIndex(h => nowT < h.t.getTime() + 3600e3);
    if (idx < 0) idx = N - 1;
    const line = (label, st) => {
        const c = wxCat(st), al = wxAlerts(st);
        return `<div class="sl"><span class="lbl">${label}</span>${wxBadge(c)}<span class="txt">${wxSummary(st)}</span>${al.length ? `<span class="why">⚠️ ${al.join('、')}</span>` : ''}</div>`;
    };
    const activeSet = (tm) => {
        let main = 0; const s = new Set();
        t.groups.forEach((g, i) => {
            if ((g.type === 'FM' || g.type === 'BECMG') && tm >= g.start.getTime()) main = i;
            if (/TEMPO|PROB/.test(g.type) && tm >= g.start.getTime() && tm < g.end.getTime()) s.add(i);
        });
        s.add(main);
        return s;
    };
    const set = (i) => {
        idx = Math.max(0, Math.min(N - 1, i));
        const h = hrs[idx];
        const dh = Math.round((h.t.getTime() - (nowT - nowT % 3600e3)) / 3600e3);
        const rel = dh === 0 ? '現在' : dh > 0 ? `+${dh}h` : `${dh}h`;
        read.innerHTML = `<div class="when">${wxPad(h.t.getUTCDate())}日 ${wxZ(h.t)}–${wxZ(new Date(h.t.getTime() + 3600e3))}<span>${rel}</span></div>`
            + line('主要', h.st) + (h.tempo ? line((h.tempoType || 'TEMPO').replace(' TEMPO', ''), h.tempo) : '');
        cursor.style.left = `${(idx + 0.5) / N * 100}%`;
        track.setAttribute('aria-valuenow', idx);
        track.setAttribute('aria-valuetext', `${wxZ(h.t)} ${wxCat(h.st)}`);
        const act = activeSet(h.t.getTime());
        grpEls.forEach(g => g.classList.toggle('on', act.has(+g.dataset.i)));
    };
    const fromX = (x) => { const b = track.getBoundingClientRect(); if (b.width) set(Math.floor((x - b.left) / b.width * N)); };
    let drag = false;
    track.addEventListener('pointerdown', e => { drag = true; try { track.setPointerCapture(e.pointerId); } catch (_) {} fromX(e.clientX); });
    track.addEventListener('pointermove', e => { if (drag) fromX(e.clientX); });
    track.addEventListener('pointerup', () => { drag = false; });
    track.addEventListener('pointercancel', () => { drag = false; });
    track.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { set(idx + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { set(idx - 1); e.preventDefault(); }
    });
    set(idx);
}

// ------------------------------------------
// 🕒 獲取 24H 歷史氣象紀錄
// ------------------------------------------
window.fetchHistoryMetarPopup = async function(icao) {
    const container = document.getElementById(`history-metar-container-${icao}`);
    if (!container) return;

    container.style.display = 'block';
    container.innerHTML = `<div style="text-align: center; color: #8e44ad; font-size: 0.9em; padding: 20px;">🔄 正在獲取 ${icao} 過去 24 小時紀錄...</div>`;

    try {
        // 注意：AWC /api/data 現在會拒絕未知查詢參數（如 _=timestamp → "Unexpected query parameter"），
        //   故不可再加時間戳；改用 cache:'no-store' 破瀏覽器快取即可。
        const cleanUrl = `https://aviationweather.gov/api/data/metar?ids=${icao}&format=json&hours=24`;

        const fetchWithTimeout = async (url, ms, label) => {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), ms);
            try {
                const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
                clearTimeout(id);
                if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
                const text = await res.text();
                if (!text || !text.trim()) throw new Error(`${label}: empty body`);
                const arr = JSON.parse(text);
                if (!Array.isArray(arr)) throw new Error(`${label}: not array`);
                return arr;
            } catch (err) {
                clearTimeout(id);
                throw err;
            }
        };

        // 並行 race,第一個成功就用（首選自有 worker 直打 NOAA）
        const wxWorker = `https://briefing-package.zihchi.workers.dev/api/wx?type=metar&ids=${encodeURIComponent(icao)}&hours=24`;
        let data;
        try {
            data = await Promise.any([
                fetchWithTimeout(wxWorker, 8000, 'worker'),
                fetchWithTimeout(cleanUrl, 8000, 'direct'),
                fetchWithTimeout(`https://corsproxy.io/?${encodeURIComponent(cleanUrl)}`, 9000, 'corsproxy'),
                fetchWithTimeout(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(cleanUrl)}`, 9000, 'codetabs'),
                fetchWithTimeout(`https://api.allorigins.win/raw?url=${encodeURIComponent(cleanUrl)}`, 9000, 'allorigins'),
            ]);
        } catch (e) {
            const reasons = (e && e.errors) ? e.errors.map(x => (x && x.message) || String(x)).join(' | ') : String(e);
            console.error(`[history METAR ${icao}] all racers failed: ${reasons}`);
            throw new Error('無法連接至氣象資料庫');
        }

        if (!data || data.length === 0) {
            container.innerHTML = `<div style="text-align: center; color: #ef4444; font-size: 0.9em; padding: 20px;">❌ 找不到 ${icao} 的歷史紀錄</div>`;
            return;
        }

        let html = `<div style="display: flex; flex-direction: column; gap: 8px;">`;
        data.forEach(item => {
            const rawText = item.rawOb || item.raw;
            const current = parseWeatherElements(rawText, 999, 99999);
            const cat = getFlightCategory(current.vis, current.ceil);
            const catLabel = cat.toUpperCase();
            
            const catColors = { vfr: '#2ecc71', mvfr: '#3498db', ifr: '#e74c3c', lifr: '#9b59b6', unk: '#95a5a6' };
            const color = catColors[cat] || catColors['unk'];
            
            const emojis = getWeatherEmojis(rawText);
            const emojiHtml = emojis ? `<span style="font-size: 13px; margin-right: 6px; vertical-align: middle;">${emojis}</span>` : '';
            
            // 處理時間格式 (支援 UNIX Timestamp 與 ISO String)
            let dateObj;
            if (typeof item.obsTime === 'number') {
                dateObj = new Date(item.obsTime * 1000);
            } else {
                dateObj = new Date(item.obsTime);
            }
            const timeStr = item.obsTime ? dateObj.toISOString().replace('T', ' ').substring(0, 16) + 'Z' : '';

            html += `
                <div style="background-color: #f8fafc; border-left: 4px solid ${color}; padding: 10px; border-radius: 6px;">
                    <div style="margin-bottom: 4px; font-size: 11px; color: #64748b; font-weight: bold;">
                        <span style="display: inline-block; background-color: ${color}; color: white; padding: 2px 6px; border-radius: 4px; margin-right: 6px;">${catLabel}</span>
                        ${emojiHtml}
                        <span style="${MONOSPACE_FONT}">${timeStr}</span>
                    </div>
                    <div style="${MONOSPACE_FONT} font-size: 13px; color: #2c3e50; word-break: break-word;">
                        ${highlightWxKeywords(wxEsc(rawText))}
                    </div>
                </div>
            `;
        });
        html += `</div>`;
        container.innerHTML = html;
    } catch (err) {
        console.warn("歷史氣象讀取失敗:", err);
        container.innerHTML = `<div style="text-align: center; color: #ef4444; font-size: 0.9em; padding: 20px;">❌ 歷史資料讀取失敗<br><span style="font-size: 0.8em; color: #94a3b8;">請檢查網路狀態</span></div>`;
    }
};

// ==========================================
// 🗺️ 核心機場座標與機隊資料庫
// ==========================================
const coordsDB = {
    "RCTP": [25.0777, 121.2328], "RCSS": [26.5283, 122.0750], "RCKH": [22.5771, 120.3500], "RCMQ": [24.2646, 120.6200], "RCNN": [22.9503, 120.2061], "RCFN": [22.7564, 121.1033],
    "RCBS": [24.4283, 118.3592], "RCQC": [23.5681, 119.6300], "RCYU": [24.0276, 121.6174], "RCFG": [26.1580, 119.9576], "RCMT": [26.2238, 120.0022], "RCKU": [23.4619, 120.3956], "RCLM": [20.7042, 116.7183],
    "RJAA": [35.7647, 140.3863], "RJBB": [34.4273, 135.2440], "RJCC": [42.7752, 141.6923], "RJCH": [41.7700, 140.8220], "RJFF": [33.5859, 130.4507], "RJFK": [31.8034, 130.7194],
    "RJFT": [32.8372, 130.8553], "RJGG": [34.8583, 136.8053], "RJSS": [38.1397, 140.9169], "RJTT": [35.5523, 139.7797], "RJOT": [34.2144, 134.0156], "RJBE": [34.6328, 135.2239],
    "ROAH": [26.1958, 127.6458], "VHHH": [22.3089, 113.9146], "VMMC": [22.1496, 113.5915], "WMKK": [2.7456, 101.7099], "WMKP": [5.2971, 100.2769],
    "RPLC": [15.1858, 120.5599], "RPLL": [14.5090, 121.0194], "RPVM": [10.3075, 123.9794], "WSSS": [1.3592, 103.9893], "VTBD": [13.9126, 100.6068],
    "VTBS": [13.6811, 100.7473], "VTBU": [12.6797, 101.0051], "VTCC": [18.7668, 98.9626], "VTSP": [8.1132, 98.3169], "VVCR": [11.9981, 109.2193],
    "VVDN": [16.0439, 108.1994], "VVNB": [21.2212, 105.8072], "VVPQ": [10.1656, 103.9944], "VVTS": [10.8188, 106.6520], "WADD": [-8.7482, 115.1675],
    "WARR": [-7.3798, 112.7836], "WIII": [-6.1256, 106.6558], "WBGG": [1.4847, 110.3468], "WICA": [-6.6264, 108.1763], "PGSN": [15.1188, 145.2428],
    "PGUM": [13.4834, 144.7960], "PTRO": [7.3672, 134.5441], "RJFU": [32.9169, 129.9136], "RJNK": [36.3934, 136.4070], "RJOS": [34.1328, 134.6066],
    "RJSN": [37.9558, 139.1133], "RKPC": [33.5113, 126.4930], "RKPK": [35.1795, 128.9382], "RKSI": [37.4602, 126.4407], "RKSS": [37.5583, 126.7906],
    "RKTN": [35.8941, 128.6587], "ROIG": [24.3964, 124.1864], "RORS": [24.8267, 125.1447], "RPMD": [7.1253, 125.6456], "CYVR": [49.1967, -123.1815],
    "EDDB": [52.3667, 13.5033], "EDDM": [48.3538, 11.7861], "EPWA": [52.1657, 20.9671], "KLAS": [36.0801, -115.1523], "KLAX": [33.9416, -118.4085],
    "KOAK": [37.7213, -122.2207], "KONT": [34.0560, -117.6012], "KPDX": [45.5898, -122.5951], "KPHX": [33.4342, -112.0080], "KSEA": [47.4489, -122.3094],
    "KSFO": [37.6189, -122.3750], "KSMF": [38.6954, -121.5908], "KTUS": [32.1161, -110.9410], "LKPR": [50.1008, 14.2600], "LOWL": [48.2332, 14.1875],
    "LOWW": [48.1103, 16.5697], "PACD": [55.2045, -162.7246], "PAFA": [64.8151, -147.8563], "PAKN": [58.6768, -156.6492], "PANC": [61.1743, -149.9962],
    "PASY": [52.7123, 174.1136], "PHNL": [21.3187, -157.9225], "PMDY": [28.2015, -177.3800], "PWAK": [19.2815, 166.6358],
    "LTAC": [40.1281, 32.9951], "LTFM": [41.2622, 28.7278], "OIIE": [35.4161, 51.1522], "OMAA": [24.4441, 54.6511], "OMDB": [25.2528, 55.3644],
    "OOMS": [23.5933, 58.2844], "OPKC": [24.9065, 67.1608], "OPLA": [31.5216, 74.4036], "OTBD": [25.2611, 51.5651], "UBBB": [40.4675, 50.0467],
    "UGTB": [41.6692, 44.9547], "VAAH": [23.0772, 72.6347], "VABB": [19.0887, 72.8679], "VDTI": [11.3703, 104.8446], "VECC": [22.6547, 88.4467],
    "VIDP": [28.5562, 77.1000], "VOMM": [12.9941, 80.1709], "VYYY": [16.9073, 96.1332]
};

const rawA321 = `
PGSN / Saipan Intl. / Saipan, Northern Mariana / A
PGUM / Guam Intl. / Agana, Guam, USA / R
PTRO / Roman Tmetuchl Intl. / Koror, Palau / A
RCKH / Kaohsiung Intl. / Kaohsiung, Taiwan / P, S
RCMQ / Taichung Intl. / Taichung, Taiwan / R
RCNN / Tainan Airport / Tainan, Taiwan / P
RCSS / Songshan Intl. / Taipei, Taiwan / A, S
RCTP / Taiwan Taoyuan Intl. / Taoyuan, Taiwan / R
RJAA / New Tokyo (Narita) Intl. / Tokyo, Japan / R
RJBB / Kansai Intl. / Osaka, Japan / R
RJBE / Kobe Airport / Kobe, Japan / R
RJCC / New Chitose Airport / Sapporo, Japan / R
RJCH / Hakodate Airport / Hakodate, Japan / R
RJFF / Fukuoka Intl. / Fukuoka, Japan / R, S
RJFK / Kagoshima Airport / Kagoshima, Japan / A
RJFT / Kumamoto Airport / Kumamoto, Japan / R
RJFU / Nagasaki Airport / Nagasaki, Japan / A
RJGG / Chubu Centrair Intl. / Nagoya, Japan / R
RJNK / Komatsu Intl. / Komatsu, Japan / A
RJOS / Tokushima Awaodori Airport / Tokushima, Japan / P
RJOT / Takamatsu Airport / Takamatsu, Japan / R
RJSN / Niigata Intl. / Niigata, Japan / A
RJSS / Sendai Intl. / Sendai, Japan / R
RJTT / Tokyo (Haneda) Intl. / Tokyo, Japan / A
RKPC / Jeju Intl. / Jeju, South Korea / A
RKPK / Gimhae Intl. / Busan, South Korea / R, S
RKSI / Incheon Intl. / Seoul, South Korea / A
RKSS / Gimpo Intl. / Seoul, South Korea / A
RKTN / Daegu Intl. / Daegu, South Korea / A
ROAH / Naha Airport / Naha, Japan / R
ROIG / Ishigaki Airport / Ishigaki, Japan / P
RORS / Shimojishima Airport / Miyakojima, Japan / R
RPLC / Clark Intl. / Angel City, Philippines / R
RPLL / Ninoy Aquino Intl / Manila, Philippines / R
RPMD / Francisco Bangoy Intl. / Davao, Philippines / A
RPVM / Mactan Cebu Intl. / Lapu Lapu, Philippines / R
VHHH / Hong Kong Intl. / Hong Kong, China / R, S
VMMC / Macao Intl. / Macao, China / R
VTBD / Don Mueang Intl. / Bangkok, Thailand / A
VTBS / Suvarnabhumi Intl. / Bangkok, Thailand / R
VTBU / U-Tapao Rayong Pattaya Intl. / Rayong, Thailand / A
VTCC / Chiang Mai Intl. / Chiang Mai, Thailand / R
VTSP / Phuket Intl. / Phuket, Thailand / A
VVCR / Cam Ranh Intl. / Khanh Hoa, Vietnam / A
VVDN / Danang Intl. / Danang, Vietnam / R
VVNB / Noi bai Intl. / Hanoi, Vietnam / R
VVPQ / Phu Quoc Intl. / Kiên Giang, Vietnam / R
VVTS / Tan Son Nhat Intl. / Ho Chi Minh, Vietnam / R
WADD / Bali Intl. / Denpasar, Indonesia / A
WARR / Juanda Intl. / Surabaya, Indonesia / A
WBGG / Kuching Intl. / Kuching, Malaysia / A
WIII / Soekarno Hatta Intl. / Jakarta, Indonesia / R
WICA / Kertajati Intl. / Majalengka, Indonesia / A
WMKP / Penang Intl. / Penang, Malaysia / R
WMKK / Kuala Lumpur Intl. / Kuala Lumpur, Malaysia / R
WSSS / Singapore Changi. / Singapore / R`;

const rawA330 = `
RCKH / Kaohsiung Intl. / Kaohsiung, Taiwan / A, S
RCSS / Songshan Intl. / Taipei, Taiwan / A, S
RCTP / Taiwan Taoyuan Intl. / Taoyuan, Taiwan / R
RJAA / New Tokyo (Narita) Intl. / Tokyo, Japan / R
RJBB / Kansai Intl. / Osaka, Japan / R
RJCC / New Chitose Airport / Sapporo, Japan / R
RJCH / Hakodate Airport / Hakodate, Japan / A
RJFF / Fukuoka Intl. / Fukuoka, Japan / R, S
RJFK / Kagoshima Airport / Kagoshima, Japan / A
RJFT / Kumamoto Airport / Kumamoto, Japan / R
RJGG / Chubu Centrair Intl. / Nagoya, Japan / R
RJOT / Takamatsu Airport / Takamatsu, Japan / A
RJSS / Sendai Intl. / Sendai, Japan / R
RJTT / Tokyo (Haneda) Intl. / Tokyo, Japan / A
ROAH / Naha Airport / Naha, Japan / R
RPLC / Clark Intl. / Angel City, Philippines / R
RPLL / Ninoy Aquino Intl / Manila, Philippines / R
RPVM / Mactan Cebu Intl. / Lapu Lapu, Philippines / A
VHHH / Hong Kong Intl. / Hong Kong, China / R, S
VMMC / Macao Intl. / Macao, China / R
VTBD / Don Mueang Intl. / Bangkok, Thailand / A
VTBS / Suvarnabhumi Intl. / Bangkok, Thailand / R
VTBU / U-Tapao Rayong Pattaya Intl. / Rayong, Thailand / A
VTCC / Chiang Mai Intl. / Chiang Mai, Thailand / R
VVCR / Cam Ranh Intl. / Khanh Hoa, Vietnam / A
VVDN / Danang Intl. / Danang, Vietnam / R
VVNB / Noi bai Intl. / Hanoi, Vietnam / R
VVPQ / Phu Quoc Intl. / Kiên Giang, Vietnam / R
VVTS / Tan Son Nhat Intl. / Ho Chi Minh, Vietnam / R
WARR / Juanda Intl. / Surabaya, Indonesia / A
WBGG / Kuching Intl. / Kuching, Malaysia / A
WIII / Soekarno Hatta Intl. / Jakarta, Indonesia / A
WMKP / Penang Intl. / Penang, Malaysia / R
WMKK / Kuala Lumpur Intl. / Kuala Lumpur, Malaysia / R
WSSS / Singapore Changi. / Singapore / R`;

// A350 機隊＝A350-941 與 A350-1041 兩型別的核准機場聯集
// （來源：CAA OpSpecs Part C 6.4 核准機場清單，Amendment 075，生效 JUL 31 2026）
// 前段為 A350-941、後段為 A350-1041；parseFleetData 依 ICAO 自動去重合併
const rawA350 = `
CYVR / Vancouver Intl. / Vancouver, Canada / A
EDDB / Berlin Brandenburg Airport / Brandenburg, Germany / A
EDDM / Munich Airport / Bavaria, Germany / A
EPWA / Warsaw Chopin Airport / Warsaw, Poland / A
KLAS / Harry Reid Intl. / Las Vegas, NV, USA / A
KLAX / Los Angeles Intl. / Los Angeles, CA, USA / R
KOAK / Oakland Intl. / Oakland, CA, USA / A
KONT / Ontario Intl. / Ontario, CA, USA / R, S
KPDX / Portland Intl. / Portland, OR, USA / A, RF
KPHX / Phoenix Sky Harbor Intl. / Phoenix, AZ, USA / R
KSEA / Seattle Intl. / SeaTac, WA, USA / R
KSFO / San Francisco Intl. / San Francisco, CA, USA / R, S
KSMF / Sacramento Intl. / Sacramento, CA, USA / A
KTUS / Tucson Intl. / Tucson, AZ, USA / A
LKPR / Prague Intl. / Prague, Czech / R
LOWL / Linz Airport / Hörsching, Austria / A
LOWW / Vienna Intl. / Schwechat, Austria / A
LTAC / Esenboğa Airport / Ankara, Turkey / A
LTFM / Istanbul Airport / Istanbul, Turkey / A
OIIE / Imam Khomeini Intl. / Tehran, Iran / A
OMAA / Abu Dhabi Intl. / Abu Dhabi, UAE / A
OMDB / Dubai Intl. / Dubai, UAE / A
OOMS / Muscat Intl. / Muscat, Oman / A
OPKC / Jinnah Intl. / Karachi, Pakistan / A
OPLA / Allama Iqbal Intl. / Lahore, Pakistan / A
OTBD / Hamad Intl. / Doha, Qatar / A
PACD / Cold Bay Airport / Cold Bay, AK, USA / A
PAFA / Fairbanks Intl. / Fairbanks, AK, USA / A
PAKN / King Salmon Airport / King Salmon, AK, USA / A
PANC / Ted Stevens Anchorage Intl. / Anchorage, AK, USA / A
PASY / Eareckson Air Station / Shemya, AK, USA / A
PGSN / Saipan Intl. / Saipan, Northern Mariana / A
PGUM / Guam Intl. / Agana, Guam, USA / A
PHNL / Inouye Intl. / Honolulu, HI, USA / A
PMDY / Henderson Field / Midway Island / A
PWAK / Wake Island Airfield / Wake Island / A
RCKH / Kaohsiung Intl. / Kaohsiung, Taiwan / A, S
RCSS / Songshan Intl. / Taipei, Taiwan / A, S
RCTP / Taiwan Taoyuan Intl. / Taoyuan, Taiwan / R
RJAA / New Tokyo (Narita) Intl. / Tokyo, Japan / R
RJBB / Kansai Intl. / Osaka, Japan / R
RJCC / New Chitose Airport / Sapporo, Japan / R
RJCH / Hakodate Airport / Hakodate, Japan / A
RJFF / Fukuoka Intl. / Fukuoka, Japan / R, S
RJGG / Chubu Centrair Intl. / Nagoya, Japan / R
RJSS / Sendai Intl. / Sendai, Japan / A
RJTT / Tokyo (Haneda) Intl. / Tokyo, Japan / A
RKPC / Jeju Intl. / Jeju, South Korea / A
RKPK / Gimhae Intl. / Busan, South Korea / A, S
RKSI / Incheon Intl. / Seoul, South Korea / A
ROAH / Naha Airport / Naha, Japan / R
RPLC / Clark Intl. / Angel City, Philippines / A
RPLL / Ninoy Aquino Intl / Manila, Philippines / R
RPVM / Mactan Cebu Intl. / Lapu Lapu, Philippines / A
UBBB / Heydar Aliyev Intl. / Baku, Azerbaijan / A
UGTB / Shota Rustaveli Tbilisi Intl. / Tbilisi, Georgia / A
VAAH / Sardar Vallabhbhai Patel Intl. / Ahmedabad, India / A
VABB / Chhatrapati Shivaji Maharaj Intl. / Mumbai, India / A
VDTI / Techo Intl. / Kandal, Cambodia / A
VECC / Netaji Subhas Chandra Bose Intl. / Kolkata, India / A
VIDP / Indira Gandhi Intl. / Delhi, India / A
VHHH / Hong Kong Intl. / Hong Kong, China / R, S
VMMC / Macao Intl. / Macao, China / R
VOMM / Chennai Intl. / Chennai, India / A
VTBD / Don Mueang Intl. / Bangkok, Thailand / A
VTBS / Suvarnabhumi Intl. / Bangkok, Thailand / R
VTBU / U-Tapao Rayong Pattaya Intl. / Rayong, Thailand / A
VTCC / Chiang Mai Intl. / Chiang Mai, Thailand / A
VVCR / Cam Ranh Intl. / Khanh Hoa, Vietnam / A
VVDN / Danang Intl. / Danang, Vietnam / A
VVNB / Noi bai Intl. / Hanoi, Vietnam / R
VVPQ / Phu Quoc Intl. / Kiên Giang, Vietnam / A
VVTS / Tan Son Nhat Intl. / Ho Chi Minh, Vietnam / R
VYYY / Yangon Intl. / Yangon, Myanmar / A
WARR / Juanda Intl. / Surabaya, Indonesia / A
WIII / Soekarno Hatta Intl. / Jakarta, Indonesia / A
WMKP / Penang Intl. / Penang, Malaysia / A
WMKK / Kuala Lumpur Intl. / Kuala Lumpur, Malaysia / A
WSSS / Singapore Changi. / Singapore / R
EDDB / Berlin Brandenburg Airport / Brandenburg, Germany / A
EDDM / Munich Airport / Bavaria, Germany / A
EPWA / Warsaw Chopin Airport / Warsaw, Poland / A
KLAS / Harry Reid Intl. / Las Vegas, NV, USA / A
KLAX / Los Angeles Intl. / Los Angeles, CA, USA / A
KONT / Ontario Intl. / Ontario, CA, USA / A, S
KPHX / Phoenix Sky Harbor Intl. / Phoenix, AZ, USA / R
KSEA / Seattle Intl. / SeaTac, WA, USA / A
KTUS / Tucson Intl. / Tucson, AZ, USA / A
LKPR / Prague Intl. / Prague, Czech / R
LOWW / Vienna Intl. / Schwechat, Austria / A
LTAC / Esenboğa Airport / Ankara, Turkey / A
LTFM / Istanbul Airport / Istanbul, Turkey / A
OIIE / Imam Khomeini Intl. / Tehran, Iran / A
OMAA / Abu Dhabi Intl. / Abu Dhabi, UAE / A
OMDB / Dubai Intl. / Dubai, UAE / A
OOMS / Muscat Intl. / Muscat, Oman / A
OPKC / Jinnah Intl. / Karachi, Pakistan / A
OPLA / Allama Iqbal Intl. / Lahore, Pakistan / A
OTBD / Hamad Intl. / Doha, Qatar / A
PACD / Cold Bay Airport / Cold Bay, AK, USA / A
PAFA / Fairbanks Intl. / Fairbanks, AK, USA / A
PAKN / King Salmon Airport / King Salmon, AK, USA / A
PANC / Ted Stevens Anchorage Intl. / Anchorage, AK, USA / A
PASY / Eareckson Air Station / Shemya, AK, USA / A
PGSN / Saipan Intl. / Saipan, Northern Mariana / A
PGUM / Guam Intl. / Agana, Guam, USA / A
PHNL / Inouye Intl. / Honolulu, HI, USA / A
PMDY / Henderson Field / Midway Island / A
RCKH / Kaohsiung Intl. / Kaohsiung, Taiwan / A, S
RCTP / Taiwan Taoyuan Intl. / Taoyuan, Taiwan / R
RJAA / New Tokyo (Narita) Intl. / Tokyo, Japan / R
RJBB / Kansai Intl. / Osaka, Japan / R
RJCC / New Chitose Airport / Sapporo, Japan / A
RJFF / Fukuoka Intl. / Fukuoka, Japan / A, S
RJGG / Chubu Centrair Intl. / Nagoya, Japan / A
RJSS / Sendai Intl. / Sendai, Japan / A
RJTT / Tokyo (Haneda) Intl. / Tokyo, Japan / A
ROAH / Naha Airport / Naha, Japan / A
RPLC / Clark Intl. / Angel City, Philippines / A
RPLL / Ninoy Aquino Intl / Manila, Philippines / A
UBBB / Heydar Aliyev Intl. / Baku, Azerbaijan / A
UGTB / Shota Rustaveli Tbilisi Intl. / Tbilisi, Georgia / A
VAAH / Sardar Vallabhbhai Patel Intl. / Ahmedabad, India / A
VABB / Chhatrapati Shivaji Maharaj Intl. / Mumbai, India / A
VDTI / Techo Intl. / Kandal, Cambodia / A
VECC / Netaji Subhas Chandra Bose Intl. / Kolkata, India / A
VIDP / Indira Gandhi Intl. / Delhi, India / A
VHHH / Hong Kong Intl. / Hong Kong, China / A, S
VMMC / Macao Intl. / Macao, China / A
VOMM / Chennai Intl. / Chennai, India / A
VTBD / Don Mueang Intl. / Bangkok, Thailand / A
VTBS / Suvarnabhumi Intl. / Bangkok, Thailand / R
VTBU / U-Tapao Rayong Pattaya Intl. / Rayong, Thailand / A
VTCC / Chiang Mai Intl. / Chiang Mai, Thailand / A
VVNB / Noi bai Intl. / Hanoi, Vietnam / A
VVTS / Tan Son Nhat Intl. / Ho Chi Minh, Vietnam / A
VYYY / Yangon Intl. / Yangon, Myanmar / A`;

const rawDomestic = `
RCTP / 桃園國際機場 / Taoyuan, Taiwan / D
RCSS / 台北松山機場 / Taipei, Taiwan / D
RCMQ / 台中國際機場 / Taichung, Taiwan / D
RCKH / 高雄國際機場 / Kaohsiung, Taiwan / D
RCBS / 金門機場 / Kinmen, Taiwan / D
RCFN / 台東機場 / Taitung, Taiwan / D
RCFG / 馬祖南竿機場 / Matsu, Taiwan / D
RCKU / 嘉義機場 / Chiayi, Taiwan / D
RCMT / 馬祖北竿機場 / Matsu, Taiwan / D
RCNN / 台南機場 / Tainan, Taiwan / D
RCQC / 澎湖機場 / Penghu, Taiwan / D
RCYU / 花蓮機場 / Hualien, Taiwan / D
RCLM / 東沙機場 / Dongsha Island, Taiwan / D`;

function parseFleetData(rawString) {
    const lines = rawString.trim().split('\n');
    const map = new Map();
    lines.forEach(line => {
        const parts = line.split('/').map(p => p.trim());
        if(parts.length >= 4) {
            const icao = parts[0];
            const name = parts[1];
            const type = parts[3];
            const coords = coordsDB[icao] || [0, 0];
            if (map.has(icao)) {
                // 如果已經存在 (例如 A350 兩機型都有)，則累加屬性字串，後續徽章函數會自動抓取最高優先級
                map.get(icao).type += ', ' + type;
            } else {
                map.set(icao, { icao, name, type, lat: coords[0], lng: coords[1] });
            }
        }
    });
    return Array.from(map.values());
}

const fleets = {
    "A321": parseFleetData(rawA321),
    "A330": parseFleetData(rawA330),
    "A350": parseFleetData(rawA350),
    "Domestic": parseFleetData(rawDomestic)
};

const weatherCache = {};
let currentFleet = "A330";
let fleetMarkersLayer;

// 🗺️ 地圖預設一律以台灣為中心（不再使用瀏覽器定位）
const TAIWAN_CENTER = [24.0, 121.0];
function wxDefaultCenter() { return TAIWAN_CENTER; }

// 🌍 全域共用：並行 race 多條 proxy 鏈路,第一個拿到資料就回傳 — 比序列備援快 + 不會被單條卡住
const fetchBulkWeatherFast = async (icaoList, type) => {
    if (!icaoList) return [];

    const fetchJson = async (url, timeoutMs, label) => {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
            clearTimeout(id);
            if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
            const text = await res.text();
            if (!text || !text.trim()) throw new Error(`${label}: empty body`);
            const data = JSON.parse(text);
            if (!Array.isArray(data)) throw new Error(`${label}: not array`);
            return data;
        } catch (err) { clearTimeout(id); throw err; }
    };

    // 首選：自有 Worker（後端以 NOAA tgftp 原始檔為主來源＝新鮮，AWC JSON API 為退路）。
    //   刻意「先等 worker」而非與各源賽跑先到先贏 —— AWC 的 /api/data 近期嚴重延遲，
    //   會回數小時前的舊報文；賽跑常被它先搶到，導致「怎麼重新整理都是舊天氣」。
    const wxWorker = `https://briefing-package.zihchi.workers.dev/api/wx?type=${type}&ids=${encodeURIComponent(icaoList)}`;
    try {
        const viaWorker = await fetchJson(wxWorker, 8000, 'worker');
        if (viaWorker && viaWorker.length) return viaWorker;
    } catch (e) { /* worker 失敗 → 落到公用備援 */ }

    // 備援：直連 AWC + 公用代理（僅 worker 掛掉時才用；此路資料可能較舊）
    // 注意：AWC 現在會拒絕未知查詢參數（_=timestamp → "Unexpected query parameter"），不可加時間戳。
    const cleanUrl = `https://aviationweather.gov/api/data/${type}?ids=${icaoList}&format=json`;
    const racers = [
        fetchJson(cleanUrl, 8000, 'direct'),
        fetchJson(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(cleanUrl)}`, 9000, 'codetabs'),
        fetchJson(`https://api.allorigins.win/raw?url=${encodeURIComponent(cleanUrl)}`, 9000, 'allorigins'),
    ];
    try {
        return await Promise.any(racers);
    } catch (e) {
        const reasons = (e && e.errors) ? e.errors.map(x => (x && x.message) || String(x)).join(' | ') : String(e);
        console.error(`[fetchBulkWeatherFast ${type}] fallback failed: ${reasons}`);
        throw new Error(`無法連接至氣象資料庫`);
    }
};

// 更新右上角狀態膠囊 (現在它本身就是「重新整理」按鈕)
const setSyncStatus = (state, fleetName) => {
    const el = document.getElementById('sync-status');
    if (!el) return;
    el.classList.remove('status-loaded', 'status-error', 'is-syncing');
    el.style.opacity = '1';
    el.style.cursor = 'pointer';
    el.disabled = false;
    el.style.backgroundColor = '';
    if (state === 'syncing') {
        el.innerHTML = `<span class="sync-ico">⟳</span> 載入中…`;
        el.classList.add('is-syncing');
        el.style.backgroundColor = '#f39c12';
        el.style.cursor = 'progress';
        el.style.opacity = '0.9';
        el.disabled = true;
        el.title = '氣象載入中，請稍候';
    } else if (state === 'loaded') {
        el.innerHTML = `✅ ${fleetName} (點此重整)`;
        el.classList.add('status-loaded');
        el.title = `${fleetName} 機隊 METAR/TAF 皆已就緒，點一下即重新抓取最新報文`;
    } else if (state === 'error') {
        el.innerHTML = '❌ 載入失敗 (點此重試)';
        el.classList.add('status-error');
        el.title = '載入失敗，點一下重試';
    } else if (state === 'idle') {
        el.innerHTML = '⏸️ 初始化中…';
        el.title = '';
    }
};

const syncFleetWeather = async (fleetName, forceRefresh = false, _retried = false) => {
    setSyncStatus('syncing', fleetName);

    const airports = fleets[fleetName];

    if (forceRefresh) {
        airports.forEach(a => { delete weatherCache[a.icao]; });
    }

    // 過濾出尚未快取的 ICAO 列表 (大幅減少切換時的 API 負擔)
    const missingIcaos = airports
        .map(a => a.icao)
        .filter(icao => !weatherCache[icao] || (!weatherCache[icao].metar && !weatherCache[icao].taf));

    try {
        if (missingIcaos.length > 0) {
            const chunkSize = 50; // 分批請求防 URL 過長
            for (let i = 0; i < missingIcaos.length; i += chunkSize) {
                const chunk = missingIcaos.slice(i, i + chunkSize).join(',');
                const [metars, tafs] = await Promise.all([
                    fetchBulkWeatherFast(chunk, 'metar'),
                    fetchBulkWeatherFast(chunk, 'taf')
                ]);

                // 初始化快取物件
                missingIcaos.slice(i, i + chunkSize).forEach(icao => {
                    if(!weatherCache[icao]) weatherCache[icao] = { metar: "", taf: "" };
                });

                metars.forEach(m => {
                    if(m.icaoId && weatherCache[m.icaoId]) weatherCache[m.icaoId].metar = m.rawOb || m.raw;
                });
                tafs.forEach(t => {
                    if(t.icaoId && weatherCache[t.icaoId]) weatherCache[t.icaoId].taf = t.rawTAF || t.raw;
                });
            }
        }

        setSyncStatus('loaded', fleetName);
        renderFleetMarkers(fleetName);

    } catch (error) {
        console.error('同步程序中斷:', error.message);
        // 第一次失敗自動重試一次 (forceRefresh),解決機隊切換冷啟動 race
        if (!_retried) {
            console.warn('[syncFleetWeather] auto-retry with forceRefresh');
            return syncFleetWeather(fleetName, true, true);
        }
        setSyncStatus('error', fleetName);
    }
};

// 地圖標籤：卡片（風、能見度、雲幕＋未來 12h TAF 小色條）；沒有 METAR 的機場只顯示 ICAO 小標

function wxMarkerHtml(airport, a) {
    const color = WX_CAT_COLOR[a.cat];
    const ring = WX_RANK[a.worst.cat] > (WX_RANK[a.cat] ?? 0) ? WX_CAT_COLOR[a.worst.cat] : 'transparent';
    const flags = (a.ts ? '⚡' : '') + (a.mAlerts.length || a.fails.length ? '⚠️' : '');
    const dot = `<span class="wxm-dot" style="background:${color};--ring:${ring}"></span><i class="wxm-leader"></i>`;
    if (!a.m) {
        return `${dot}<div class="wxm-card compact" style="--c:${color}"><div class="hd"><span>${airport.icao}</span>${flags ? `<span>${flags}</span>` : ''}</div></div>`;
    }
    const m = a.m, low = c => c ? ' class="low"' : '';
    const nowT = Date.now();
    const mini = a.t ? a.t.hours.filter(h => h.t.getTime() + 3600e3 > nowT).slice(0, 12).map(h => {
        const c = h.tempo && WX_RANK[wxCat(h.tempo)] > WX_RANK[wxCat(h.st)] ? wxCat(h.tempo) : wxCat(h.st);
        return `<i style="background:${WX_CAT_COLOR[c]}"></i>`;
    }).join('') : '';
    return `${dot}<div class="wxm-card" style="--c:${color}"><div class="hd"><span>${airport.icao}</span>${flags ? `<span>${flags}</span>` : ''}</div>
        <div class="bd"><div${low(m.wind && (m.wind.gust || m.wind.spd) > WX_MINS.wind)}>${wxArrow(m.wind)}${m.wind ? m.wind.spd + (m.wind.gust ? 'G' + m.wind.gust : '') + ' kt' : '—'}</div>
        <div${low((m.vis ?? 9999) < WX_MINS.vis)}>${wxFmtVis(m.vis)}</div><div${low(wxCeil(m) < WX_MINS.ceil)}>${wxFmtCeil(m)}</div></div>
        ${mini ? `<div class="mini" title="未來 12 小時 TAF">${mini}</div>` : ''}</div>`;
}

// 依目前縮放位置替每張卡片找不重疊的位置（優先處理天氣最差的機場），並畫引導線
function wxLayoutLabels() {
    const map = window.aviationMapInstance;
    if (!map || !fleetMarkersLayer) return;
    const size = map.getSize();
    const items = [];
    fleetMarkersLayer.eachLayer(mk => {
        const el = mk.getElement && mk.getElement();
        if (!el) return;
        const card = el.querySelector('.wxm-card'); if (!card) return;
        const p = map.latLngToContainerPoint(mk.getLatLng());
        items.push({ el, card, leader: el.querySelector('.wxm-leader'), x: p.x, y: p.y, score: mk._wxScore || 0 });
    });
    const placed = items.map(it => ({ x: it.x - 8, y: it.y - 8, w: 16, h: 16 }));
    const hit = r => placed.some(q => r.x < q.x + q.w + 3 && r.x + r.w + 3 > q.x && r.y < q.y + q.h + 3 && r.y + r.h + 3 > q.y);
    items.sort((a, b) => b.score - a.score).forEach(it => {
        const w = it.card.offsetWidth, h = it.card.offsetHeight, g = 10;
        const cands = [[g, -h - g], [-w - g, -h - g], [g, g], [-w - g, g], [g, -h / 2], [-w - g, -h / 2], [-w / 2, -h - g - 6], [-w / 2, g + 6],
            [g + 28, -h - g - 28], [-w - g - 28, -h - g - 28], [g + 28, g + 28], [-w - g - 28, g + 28]];
        let best = null;
        for (const [dx, dy] of cands) {
            const r = { x: it.x + dx, y: it.y + dy, w, h };
            const inView = r.x >= 2 && r.y >= 2 && r.x + w <= size.x - 2 && r.y + h <= size.y - 2;
            if (!inView && best) continue;
            if (!hit(r)) { best = { dx, dy, r }; if (inView) break; }
            else if (!best) best = { dx, dy, r, clash: true };
        }
        placed.push(best.r);
        it.card.style.left = best.dx + 'px';
        it.card.style.top = best.dy + 'px';
        // 引導線：點 → 卡片最近的邊
        const ex = Math.max(best.dx, Math.min(0, best.dx + w)), ey = Math.max(best.dy, Math.min(0, best.dy + h));
        const len = Math.hypot(ex, ey);
        if (it.leader) {
            it.leader.style.width = (len > 6 ? len : 0) + 'px';
            it.leader.style.transform = `rotate(${Math.atan2(ey, ex)}rad)`;
        }
    });
}

function renderFleetMarkers(fleetName, keepView = false) {
    if (fleetMarkersLayer) fleetMarkersLayer.clearLayers();
    const airports = fleets[fleetName] || [];
    airports.forEach(airport => {
        if (airport.lat === 0 && airport.lng === 0) return; // 略過無座標的機場
        // 跨太平洋航線由西向東：西半球機場(經度為負)畫在 +360 的世界複本，太平洋與美國顯示在台灣右邊
        const plotLng = airport.lng < 0 ? airport.lng + 360 : airport.lng;
        const cache = weatherCache[airport.icao] || { metar: "", taf: "" };
        const a = wxAnalyze(cache.metar, cache.taf);
        const icon = L.divIcon({ className: 'wxm-icon', html: wxMarkerHtml(airport, a), iconSize: [0, 0], iconAnchor: [0, 0] });
        const marker = L.marker([airport.lat, plotLng], { icon, zIndexOffset: a.score * 10 }).addTo(fleetMarkersLayer);
        marker._wxScore = a.score;
        marker.on('click', function() { wxOpenAirport(airport); });
    });
    // 預設視角：以台灣為中心，zoom 6（切換機隊時）；改警戒條件時保留目前視角
    if (!keepView && window.aviationMapInstance) window.aviationMapInstance.setView(wxDefaultCenter(), 6);
    wxLayoutLabels();
    renderWxOverview(fleetName);
}

function wxOpenAirport(airport) {
    const c = weatherCache[airport.icao] || { metar: "", taf: "" };
    openWxSheet(airport, c.metar, c.taf); // 先用快取即時開，避免空白
    // 背景抓最新（tgftp 優先）覆蓋：解決總覽批次走 AWC 時面板顯示舊報文
    if (typeof window.refetchAirportWx === 'function') window.refetchAirportWx(airport.icao);
}

// 機隊總覽表：最差的排最前面；預設只列最差 5 個，可展開全部
const WX_OVERVIEW_TOP = 5;
let wxOverviewAll = false;
function renderWxOverview(fleetName) {
    const tbody = document.getElementById('wx-overview-body');
    if (!tbody) return;
    const all = (fleets[fleetName] || []).map(ap => {
        const c = weatherCache[ap.icao] || { metar: "", taf: "" };
        return { ap, a: wxAnalyze(c.metar, c.taf) };
    }).sort((x, y) => y.a.score - x.a.score);
    const rows = wxOverviewAll ? all : all.slice(0, WX_OVERVIEW_TOP);
    const more = document.getElementById('wx-overview-more');
    if (more) {
        more.hidden = all.length <= WX_OVERVIEW_TOP;
        more.textContent = wxOverviewAll ? '收起，只看最差 5 個 ▴' : `顯示全部 ${all.length} 個機場 ▾`;
        more.onclick = () => { wxOverviewAll = !wxOverviewAll; renderWxOverview(fleetName); };
    }
    tbody.innerHTML = rows.map(({ ap, a }) => {
        const w = a.worst, worse = a.m && WX_RANK[w.cat] > WX_RANK[a.cat];
        const f0 = a.fails[0];
        const alert = a.mAlerts.length ? `<span class="why">現在：${a.mAlerts.join('、')}</span>`
            : f0 ? `<span class="why">${f0.tempo ? 'TEMPO ' : ''}${wxZRange(f0.start, f0.end)} ${f0.why}</span>`
            : (a.m || a.t) ? '<span class="ok">✓ 未觸發</span>' : '<span class="muted">—</span>';
        return `<tr data-icao="${ap.icao}"><td><b>${ap.icao}</b> <span class="muted">${wxEsc(ap.name)}</span></td>
            <td>${a.m ? wxBadge(a.cat) : '<span class="muted">無資料</span>'} ${a.ts ? '⚡' : ''}</td>
            <td>${!a.t ? '<span class="muted">—</span>' : worse ? `${wxBadge(w.cat)} <span class="muted">${w.tempo ? 'TEMPO ' : ''}${wxZ(w.at)} 起</span>` : '<span class="muted">無變差</span>'}</td>
            <td>${alert}</td><td>${wxAgeChip(a.ageMin)}</td></tr>`;
    }).join('');
    tbody.querySelectorAll('tr').forEach(tr => tr.addEventListener('click', () => {
        const ap = (fleets[fleetName] || []).find(x => x.icao === tr.dataset.icao);
        if (!ap) return;
        wxOpenAirport(ap);
        const shell = document.getElementById('map-shell');
        if (shell) shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
}

// 警戒條件設定面板
function initWxControls() {
    const $ = id => document.getElementById(id);
    const summary = () => {
        const s = $('wx-mins-summary');
        if (s) s.textContent = `雲幕 ${WX_MINS.ceil} ft · 能見度 ${WX_MINS.vis} m · 風 ${WX_MINS.wind} kt${WX_MINS.ts ? ' · 雷雨' : ''}`;
    };
    if ($('wx-min-ceil')) {
        $('wx-min-ceil').value = WX_MINS.ceil; $('wx-min-vis').value = WX_MINS.vis; $('wx-min-wind').value = WX_MINS.wind; $('wx-min-ts').checked = WX_MINS.ts;
        const apply = () => {
            const num = (id, d) => { const v = parseInt($(id).value, 10); return isNaN(v) ? d : v; };
            WX_MINS = { ceil: num('wx-min-ceil', 0), vis: num('wx-min-vis', 0), wind: num('wx-min-wind', 999), ts: $('wx-min-ts').checked };
            try { localStorage.setItem('wx-alert-lines', JSON.stringify(WX_MINS)); } catch (e) {}
            summary();
            renderFleetMarkers(currentFleet, true);
            const ap = window._wxSheetAirport;
            if (ap) { const c = weatherCache[ap.icao] || {}; openWxSheet(ap, c.metar || window._wxSheetMetar || '', c.taf || window._wxSheetTaf || ''); }
        };
        ['wx-min-ceil', 'wx-min-vis', 'wx-min-wind'].forEach(id => $(id).addEventListener('change', apply));
        $('wx-min-ts').addEventListener('change', apply);
        $('wx-min-reset').addEventListener('click', () => {
            $('wx-min-ceil').value = WX_MINS_DEFAULT.ceil; $('wx-min-vis').value = WX_MINS_DEFAULT.vis; $('wx-min-wind').value = WX_MINS_DEFAULT.wind; $('wx-min-ts').checked = WX_MINS_DEFAULT.ts;
            apply();
        });
        summary();
    }
}

// IATA 三碼 → ICAO 四碼：對照表 data/iata-icao.json（OpenFlights，約 6000 個機場），第一次用到才下載
let _wxIataMap = null;
async function wxIataToIcao(iata) {
    if (!_wxIataMap) {
        const res = await fetch('data/iata-icao.json');
        if (!res.ok) throw new Error('IATA 對照表載入失敗');
        _wxIataMap = (await res.json()).map || {};
    }
    return _wxIataMap[String(iata).toUpperCase()] || '';
}

function initAviationMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;

    if (window.aviationMapInstance) {
        window.aviationMapInstance.remove();
    }

    window.aviationMapInstance = L.map('map').setView(wxDefaultCenter(), 6);

    // 底圖：改用 OpenStreetMap 官方圖磚（免 API key）。CARTO 免費底圖已改為需金鑰，
    // 未帶 key 會在圖磚上烤入「API KEY REQUIRED」浮水印，故改回 OSM。
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19
    }).addTo(window.aviationMapInstance);

    fleetMarkersLayer = L.layerGroup().addTo(window.aviationMapInstance);
    // 縮放／平移後重新排卡片位置，避免互相重疊
    window.aviationMapInstance.on('zoomend moveend', wxLayoutLabels);
    initWxControls();

    // 點地圖空白處 → 關閉氣象大面板（marker 點擊不會觸發 map click，兩者不衝突）
    window.aviationMapInstance.on('click', function() { window.closeWxSheet(); });

    // （已移除自製「連點兩下放大」touchend 手勢：與觸控/顯示有干擾，且已預設 zoom 6，
    //   不需再放大。保留 Leaflet 原生的平移／雙指縮放，維持最順的原裝觸控體驗。）

    // 綁定機隊切換按鈕
    document.querySelectorAll('.fleet-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.fleet-btn').forEach(b => {
                b.classList.remove('active'); b.classList.add('inactive');
            });
            this.classList.remove('inactive'); this.classList.add('active');

            currentFleet = this.getAttribute('data-fleet');
            window.closeWxSheet();
            syncFleetWeather(currentFleet, false);
        });
    });

    // 右上角狀態膠囊現在也是「重新整理」按鈕
    const statusBtn = document.getElementById('sync-status');
    if (statusBtn) {
        statusBtn.addEventListener('click', () => {
            if (statusBtn.disabled) return; // 同步中時 setSyncStatus 已 disable
            syncFleetWeather(currentFleet, true);
        });
    }

    // 自訂 ICAO 搜尋功能
    const btnSearchIcao = document.getElementById('btn-search-icao');
    // 輸入框按 Enter 直接搜尋
    const icaoInput = document.getElementById('custom-icao-input');
    if (icaoInput && btnSearchIcao) {
        icaoInput.addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!btnSearchIcao.disabled) btnSearchIcao.click(); }
        });
    }
    if (btnSearchIcao) {
        btnSearchIcao.addEventListener('click', async function() {
            const inputEl = document.getElementById('custom-icao-input');
            let icao = inputEl.value.trim().toUpperCase();
            const btn = this;

            // 接受 ICAO 四碼（例 KJFK）或 IATA 三碼（例 JFK）
            if(!/^[A-Z0-9]{4}$/.test(icao) && !/^[A-Z]{3}$/.test(icao)) {
                btn.innerText = "⚠️ 3或4碼";
                btn.style.background = "#e74c3c";
                setTimeout(() => { btn.innerText = "🔍 搜尋"; btn.style.background = "#8e44ad"; }, 2000);
                return;
            }

            btn.disabled = true;
            btn.innerText = "⏳ 尋找...";
            btn.style.opacity = "0.7";

            try {
                // IATA 三碼 → 先轉成 ICAO
                let iata = '';
                if (icao.length === 3) {
                    iata = icao;
                    icao = await wxIataToIcao(iata);
                    if (!icao) throw new Error(`查無 IATA 代碼 ${iata}`);
                }
                // 內建機場（任一機隊清單裡有）：直接打開它的面板，不另外打 🌟、不重複抓三次資料
                const builtin = (fleets[currentFleet] || []).find(a => a.icao === icao)
                    || Object.values(fleets).flat().find(a => a.icao === icao);
                if (builtin) {
                    if (window._wxCustomMarker) { window.aviationMapInstance.removeLayer(window._wxCustomMarker); window._wxCustomMarker = null; }
                    if (builtin.lat || builtin.lng) {
                        const plotLng = builtin.lng < 0 ? builtin.lng + 360 : builtin.lng;
                        window.aviationMapInstance.setView([builtin.lat, plotLng], Math.max(window.aviationMapInstance.getZoom(), 6));
                    }
                    wxOpenAirport(builtin); // 先用已載入的報文秒開，背景再確認最新報文
                    btn.disabled = false;
                    btn.innerText = "🔍 搜尋";
                    btn.style.opacity = "1";
                    inputEl.value = "";
                    return;
                }
                // 不在任何機隊清單內的機場也要能查：三個請求各自成敗，只要有報文或座標就顯示
                const settled = await Promise.allSettled([
                    fetchBulkWeatherFast(icao, 'airport'),
                    fetchBulkWeatherFast(icao, 'metar'),
                    fetchBulkWeatherFast(icao, 'taf')
                ]);
                const pick = (r) => (r.status === 'fulfilled' && Array.isArray(r.value)) ? (r.value.find(x => (x.icaoId || x.id || x.icao) === icao) || r.value[0]) : null;
                const apInfo = pick(settled[0]), metarObj = pick(settled[1]), tafObj = pick(settled[2]);

                const rawMetarText = metarObj ? (metarObj.rawOb || metarObj.raw || "") : "";
                const rawTafText = tafObj ? (tafObj.rawTAF || tafObj.raw || "") : "";

                // 座標：AWC 機場資料 → METAR/TAF JSON 內的座標 → 內建座標表
                let lat, lon;
                for (const o of [apInfo, metarObj, tafObj]) {
                    if (o && o.lat != null && o.lon != null) { lat = +o.lat; lon = +o.lon; break; }
                }
                if ((lat == null || lon == null) && typeof coordsDB !== 'undefined' && coordsDB[icao]) { [lat, lon] = coordsDB[icao]; }
                let siteName = (apInfo && apInfo.name) || (metarObj && metarObj.name) || (tafObj && tafObj.name) || icao;
                if (iata) siteName += ` (${iata})`;

                if (!rawMetarText && !rawTafText && (lat == null || lon == null)) {
                    throw new Error("查無此機場的 METAR／TAF");
                }

                // 只保留最近一次搜尋的 🌟，舊的移除
                if (window._wxCustomMarker) { window.aviationMapInstance.removeLayer(window._wxCustomMarker); window._wxCustomMarker = null; }
                const searchedAirport = { icao: icao, name: siteName, lat: lat, lng: lon };

                if (lat != null && lon != null) {
                    const customIcon = L.divIcon({
                        html: '<div style="font-size:26px; text-shadow: 2px 2px 4px rgba(0,0,0,0.5); line-height: 1; transform: translate(-5px, -15px);">🌟</div>',
                        className: 'custom-icao-icon',
                        iconSize: [30, 30],
                        iconAnchor: [15, 30]
                    });
                    const plotLon = lon < 0 ? lon + 360 : lon; // 西半球畫在台灣右邊的世界複本（同機隊 marker 邏輯）
                    const customMarker = L.marker([lat, plotLon], {icon: customIcon, zIndexOffset: 1000}).addTo(window.aviationMapInstance);
                    window._wxCustomMarker = customMarker;
                    customMarker.on('click', function() { openWxSheet(searchedAirport, rawMetarText, rawTafText); });
                    window.aviationMapInstance.flyTo([lat, plotLon], 6, { duration: 1.5 });
                    // 等飛行動畫結束再開大面板，不然地圖還在飛就被蓋住
                    setTimeout(() => openWxSheet(searchedAirport, rawMetarText, rawTafText), 1600);
                } else {
                    // 查不到座標：不畫 🌟，直接開面板顯示報文
                    openWxSheet(searchedAirport, rawMetarText, rawTafText);
                }

                btn.disabled = false;
                btn.innerText = "🔍 搜尋";
                btn.style.opacity = "1";
                inputEl.value = ""; 

            } catch (err) {
                console.error("自訂機場搜尋失敗:", err);
                btn.innerText = "❌ 失敗";
                btn.style.background = "#e74c3c";
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerText = "🔍 搜尋";
                    btn.style.background = "#8e44ad";
                    btn.style.opacity = "1";
                }, 2500);
            }
        });
    }

    // 啟動預設機隊同步 (預設為 A330)
    syncFleetWeather(currentFleet, false);
}

// ==========================================
// ⏳ Curfew Calculator 核心邏輯
// ==========================================
function initCurfewCalculator() {
    const box = document.getElementById('curfewBox');
    if (!box) return;

    const $ = (id) => document.getElementById(id);
    const pad = (n) => String(n).padStart(2, '0');
    const parseHM = (v) => {
        const d = String(v == null ? '' : v).replace(/\D/g, '').slice(0, 4);
        if (!d) return null;
        const mm = parseInt(d.slice(-2) || '0', 10);
        const hh = parseInt(d.slice(0, -2) || '0', 10);
        return hh * 60 + mm;
    };
    const fmtNTime = (v) => {
        const d = String(v || '').replace(/\D/g, '').slice(0, 4);
        if (d.length <= 2) return d;
        return d.slice(0, 2) + ':' + d.slice(2);
    };
    const intVal = (el) => parseInt((el.value || '').replace(/\D/g, ''), 10) || 0;
    const fmtDur = (m) => { const neg = m < 0; m = Math.abs(m); return (neg ? '-' : '') + Math.floor(m / 60) + ':' + pad(m % 60); };
    const tzVal = () => parseInt($('cfTz').value, 10) || 8;
    const fullDT = (d) => `${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())} ${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;
    const toLcl = (d) => new Date(d.getTime() + tzVal() * 3600000);
    const tzLabel = () => { const t = tzVal(); return `UTC${t > 0 ? '+' : (t === 0 ? '±' : '')}${t}`; };
    const dual = (utc) => `<div class="cf-lcl" style="font-weight:800;">${fullDT(toLcl(utc))} L ${tzLabel()}</div><div class="cf-utc" style="font-weight:700;font-size:.92em;">${fullDT(utc)} Z</div>`;
    // 後推／起飛時間用「出發地」時區顯示（例：人在台北、宵禁在福岡）
    const orgTz = () => { const v = parseInt($('cfOrgTz').value, 10); return isNaN(v) ? 8 : v; };
    const orgLabel = () => { const t = orgTz(); return `UTC${t > 0 ? '+' : (t === 0 ? '±' : '')}${t}`; };
    const dualOrg = (utc) => `<div class="cf-lcl" style="font-weight:800;">${fullDT(new Date(utc.getTime() + orgTz() * 3600000))} L ${orgLabel()}</div><div class="cf-utc" style="font-weight:700;font-size:.92em;">${fullDT(utc)} Z</div>`;

    const state = { type: 'parking', mode: 'zulu', sectorCount: 1, inputMode: 'block' };
    let gFirstOut = null; // latest Sector-1 off-block (UTC) for the countdown

    // ---- dest-TZ select ----
    const tzSel = $('cfTz');
    tzSel.innerHTML = '';
    for (let i = -12; i <= 14; i++) {
        const sign = i > 0 ? '+' : (i === 0 ? '±' : '');
        const opt = new Option(`UTC${sign}${i}`, i);
        if (i === 8) opt.selected = true;
        tzSel.add(opt);
    }
    const orgSel = $('cfOrgTz');
    orgSel.innerHTML = tzSel.innerHTML;
    orgSel.value = '8';

    // ---- sectors (1 visible, up to 6) ----
    function sectorCard(i) {
        return `<div class="cf-sector${i > 1 ? ' hide' : ''}" data-sec="${i}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="cf-label">Sector ${i}</span>
                <span class="cf-label">Dur <span class="cf-dur" style="font-family:ui-monospace,monospace;color:#4a3627;">0:00</span></span>
            </div>
            <div class="cf-block-mode">
                <div class="cf-label" style="text-align:center;">Total Block Time (HH:MM)</div>
                <input class="cf-in cf-ntime cf-block" inputmode="numeric" placeholder="HH:MM">
            </div>
            <div class="cf-detail-mode hide">
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
                    <div><div class="cf-label" style="text-align:center;">Taxi Out(m)</div><input class="cf-in cf-nint cf-txo" inputmode="numeric" placeholder="0" value="15"></div>
                    <div><div class="cf-label" style="text-align:center;">Trip</div><input class="cf-in cf-ntime cf-trip" inputmode="numeric" placeholder="HH:MM"></div>
                    <div><div class="cf-label" style="text-align:center;">Taxi In(m)</div><input class="cf-in cf-nint cf-txi" inputmode="numeric" placeholder="0" value="15"></div>
                </div>
            </div>
        </div>`;
    }
    function taRow(i) {
        return `<div class="cf-ta hide" data-ta="${i}"><span class="cf-label">轉場 TA</span><input class="cf-in cf-ntime cf-ta-in" inputmode="numeric" value="01:00" style="width:90px;"></div>`;
    }
    let secHtml = '';
    for (let i = 1; i <= 6; i++) { secHtml += sectorCard(i); if (i < 6) secHtml += taRow(i); }
    $('cfSectors').innerHTML = secHtml;

    function renderSectorButtons() {
        $('cfAddBtn').style.display = state.sectorCount < 6 ? '' : 'none';
        $('cfRemoveBtn').classList.toggle('hide', state.sectorCount <= 1);
    }
    function addSector() {
        if (state.sectorCount < 6) {
            state.sectorCount++;
            box.querySelector(`.cf-sector[data-sec="${state.sectorCount}"]`).classList.remove('hide');
            const ta = box.querySelector(`.cf-ta[data-ta="${state.sectorCount - 1}"]`);
            if (ta) ta.classList.remove('hide');
        }
        renderSectorButtons(); recompute();
    }
    function removeSector() {
        if (state.sectorCount > 1) {
            box.querySelector(`.cf-sector[data-sec="${state.sectorCount}"]`).classList.add('hide');
            const ta = box.querySelector(`.cf-ta[data-ta="${state.sectorCount - 1}"]`);
            if (ta) ta.classList.add('hide');
            state.sectorCount--;
        }
        renderSectorButtons(); recompute();
    }

    // ---- curfew datetime helpers ----
    function curfewUTC() {
        const dStr = $('cfDate').value, tStr = $('cfTime').value;
        if (!dStr || !tStr) return null;
        const mins = parseHM(tStr); if (mins == null) return null;
        const parts = dStr.split('-').map(Number);
        if (parts.length !== 3 || !parts[0]) return null;
        const raw = Date.UTC(parts[0], parts[1] - 1, parts[2], Math.floor(mins / 60), mins % 60);
        return new Date(state.mode === 'zulu' ? raw : raw - tzVal() * 3600000);
    }
    function renderCurfewFromUTC(utc) {
        const disp = state.mode === 'zulu' ? utc : new Date(utc.getTime() + tzVal() * 3600000);
        $('cfDate').value = `${disp.getUTCFullYear()}-${pad(disp.getUTCMonth() + 1)}-${pad(disp.getUTCDate())}`;
        $('cfTime').value = `${pad(disp.getUTCHours())}:${pad(disp.getUTCMinutes())}`;
    }
    function updateBadge() {
        const b = $('cfBadge');
        b.textContent = state.mode === 'zulu' ? 'Z' : 'L';
        b.className = 'cf-badge ' + (state.mode === 'zulu' ? 'z' : 'l');
    }
    function updateTypeUI() {
        box.querySelectorAll('.cf-type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === state.type));
        const idx = { landing: 0, parking: 1, takeoff: 2 }[state.type] || 0;
        $('cfTypePill').style.transform = `translateX(${idx * 100}%)`;
        $('cfTkoCard').classList.toggle('hide', state.type !== 'takeoff');
        $('cfCurfewLabel').textContent = state.type === 'takeoff' ? 'Departure Curfew 最晚起飛（宵禁機場）' : 'Arrival Curfew 宵禁時間';
    }
    function updateInputModeUI() {
        const isBlock = state.inputMode === 'block';
        box.querySelectorAll('.cf-imode-btn').forEach(b => b.classList.toggle('active', b.dataset.imode === state.inputMode));
        $('cfInputModePill').style.transform = isBlock ? 'translateX(0)' : 'translateX(100%)';
        box.querySelectorAll('.cf-block-mode').forEach(el => el.classList.toggle('hide', !isBlock));
        box.querySelectorAll('.cf-detail-mode').forEach(el => el.classList.toggle('hide', isBlock));
        $('cfSecLabel').textContent = isBlock
            ? 'Sectors 航段（Total Block Time，HH:MM）'
            : 'Sectors 航段（Taxi Out / Trip / Taxi In，分鐘/HH:MM）';
        $('cfBlockHint').classList.toggle('hide', !isBlock);
    }
    function setDefaultDate() {
        const n = new Date();
        $('cfDate').value = `${n.getUTCFullYear()}-${pad(n.getUTCMonth() + 1)}-${pad(n.getUTCDate())}`;
    }

    function drawTimeline(sched, taMins, startD, endD, finalTa, endLabel) {
        const c = $('cfTimeline'); if (!c) return;
        c.innerHTML = '';
        if (endD.getTime() <= startD.getTime()) return;
        const padMs = 30 * 60000;
        const s0 = startD.getTime() - padMs, s1 = endD.getTime() + padMs;
        const total = (s1 - s0) / 60000;
        const X = (ms) => ((ms - s0) / 60000 / total) * 100;
        const W = (m) => (m / total) * 100;
        sched.forEach((sd, i) => {
            const b = document.createElement('div');
            b.className = 'cf-blk'; b.style.background = '#8b5a2b'; b.style.top = '12px';
            b.style.left = X(sd.out.getTime()) + '%'; b.style.width = Math.max(W((sd.in - sd.out) / 60000), 1) + '%';
            b.textContent = 'S' + (i + 1);
            c.appendChild(b);
            if (i < sched.length - 1 && (taMins[i] || 0) > 0) {
                const t = document.createElement('div');
                t.className = 'cf-blk'; t.style.top = '42px'; t.style.color = '#78350f';
                t.style.background = 'repeating-linear-gradient(45deg,#fde68a,#fde68a 6px,#f59e0b 6px,#f59e0b 12px)';
                t.style.left = X(sd.in.getTime()) + '%'; t.style.width = Math.max(W(taMins[i]), 0.5) + '%';
                t.textContent = 'TA';
                c.appendChild(t);
            }
        });
        const addTick = (d, label) => {
            const x = X(d.getTime()); if (x < 0 || x > 100) return;
            const tk = document.createElement('div'); tk.className = 'cf-tick'; tk.style.left = x + '%'; c.appendChild(tk);
            const l = document.createElement('div'); l.className = 'cf-ticklbl';
            if (x < 8) { l.style.left = '0'; l.style.transform = 'none'; }
            else if (x > 92) { l.style.right = '0'; l.style.left = 'auto'; l.style.transform = 'none'; }
            else l.style.left = x + '%';
            l.textContent = label + '\n' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + 'z';
            c.appendChild(l);
        };
        // 起飛宵禁：最後一段落地後，在宵禁機場的地面時間
        if (finalTa > 0 && sched.length) {
            const last = sched[sched.length - 1];
            const t = document.createElement('div');
            t.className = 'cf-blk'; t.style.top = '42px'; t.style.color = '#78350f';
            t.style.background = 'repeating-linear-gradient(45deg,#fde68a,#fde68a 6px,#f59e0b 6px,#f59e0b 12px)';
            t.style.left = X(last.in.getTime()) + '%'; t.style.width = Math.max(W(finalTa), 0.5) + '%';
            t.textContent = 'TA';
            c.appendChild(t);
        }
        addTick(startD, 'PUSH');
        addTick(endD, endLabel || 'IN');
    }

    function recompute() {
        const u0 = curfewUTC();
        $('cfConv').innerHTML = u0
            ? (state.mode === 'zulu'
                ? `<span class="cf-lcl">${fullDT(toLcl(u0))} L ${tzLabel()}</span>`
                : `<span class="cf-utc">${fullDT(u0)} Z</span>`)
            : '';

        const isBlock = state.inputMode === 'block';
        $('cfTakeoffRow').classList.toggle('hide', isBlock);
        const secs = [...box.querySelectorAll('.cf-sector:not(.hide)')];
        const durs = []; let total = 0; let lastTxi = 0;
        secs.forEach((s, idx) => {
            let dur, txo, txi;
            if (isBlock) {
                dur = parseHM(s.querySelector('.cf-block').value) || 0;
                txo = 0; txi = 0;
            } else {
                txo = intVal(s.querySelector('.cf-txo'));
                txi = intVal(s.querySelector('.cf-txi'));
                dur = txo + (parseHM(s.querySelector('.cf-trip').value) || 0) + txi;
            }
            s.querySelector('.cf-dur').textContent = fmtDur(dur);
            durs.push({ dur, txo, txi });
            total += dur;
            if (idx === secs.length - 1) lastTxi = txi;
        });
        const tas = [...box.querySelectorAll('.cf-ta:not(.hide)')];
        const taMins = []; let taTotal = 0;
        tas.forEach(t => { const v = parseHM(t.querySelector('.cf-ta-in').value) || 0; taMins.push(v); taTotal += v; });
        const isTko = state.type === 'takeoff';
        const tkoTa = isTko ? (parseHM($('cfTkoTa').value) || 0) : 0;
        const tkoTxo = isTko ? intVal($('cfTkoTxo')) : 0;
        const grand = total + taTotal + tkoTa + tkoTxo;
        $('cfTotal').textContent = fmtDur(grand);

        const cf = curfewUTC();
        const pbEl = $('cfPushback'), toEl = $('cfTakeoff'), schEl = $('cfSchedule'), tlWrap = $('cfTimelineWrap');
        if (!cf || grand <= 0 || secs.length === 0) {
            gFirstOut = null;
            pbEl.style.color = '#a8a29e'; pbEl.textContent = '輸入宵禁與航段後計算';
            toEl.style.color = '#a8a29e'; toEl.textContent = '--';
            schEl.classList.add('hide'); tlWrap.classList.add('hide');
            return;
        }

        // 倒推起點：關車＝宵禁時間；落地＝宵禁＋最後一段 taxi in；起飛＝宵禁－Taxi Out－在宵禁機場的地面時間
        const targetLastIn = state.type === 'parking' ? cf
            : state.type === 'takeoff' ? new Date(cf.getTime() - (tkoTxo + tkoTa) * 60000)
            : new Date(cf.getTime() + lastTxi * 60000);
        const sched = []; let cursorIn = targetLastIn;
        for (let i = secs.length - 1; i >= 0; i--) {
            const inT = cursorIn;
            const outT = new Date(inT.getTime() - durs[i].dur * 60000);
            sched[i] = { out: outT, in: inT };
            if (i > 0) cursorIn = new Date(outT.getTime() - taMins[i - 1] * 60000);
        }
        const firstOut = sched[0].out;
        const firstTakeoff = new Date(firstOut.getTime() + durs[0].txo * 60000);
        gFirstOut = firstOut;

        pbEl.style.color = ''; pbEl.innerHTML = dualOrg(firstOut);
        toEl.style.color = ''; toEl.innerHTML = dualOrg(firstTakeoff);

        let rows = '';
        sched.forEach((s, i) => {
            rows += `<div style="display:flex;justify-content:space-between;font-size:.8rem;"><span style="font-weight:800;color:#78716c;">Sector ${i + 1}</span><span class="cf-utc" style="font-family:ui-monospace,monospace;">OUT ${pad(s.out.getUTCHours())}${pad(s.out.getUTCMinutes())}z → IN ${pad(s.in.getUTCHours())}${pad(s.in.getUTCMinutes())}z</span></div>`;
        });
        if (isTko) {
            const pushT = new Date(cf.getTime() - tkoTxo * 60000);
            rows += `<div style="display:flex;justify-content:space-between;font-size:.8rem;"><span style="font-weight:800;color:#b45309;">宵禁機場</span><span class="cf-utc" style="font-family:ui-monospace,monospace;">後推 ${pad(pushT.getUTCHours())}${pad(pushT.getUTCMinutes())}z → 起飛 ${pad(cf.getUTCHours())}${pad(cf.getUTCMinutes())}z</span></div>`;
        }
        schEl.innerHTML = `<div class="cf-label" style="margin-bottom:4px;">回推時刻表 (UTC Z)</div>` + rows;
        schEl.classList.remove('hide');

        drawTimeline(sched, taMins, firstOut, isTko ? cf : targetLastIn, tkoTa, isTko ? 'TKOF' : 'IN');
        tlWrap.classList.remove('hide');
    }

    function updateClock() {
        const now = new Date();
        $('liveUTCClock').textContent = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
        const cd = $('curfewCountdown');
        if (gFirstOut) {
            const signed = gFirstOut.getTime() - now.getTime();
            const past = signed < 0;
            let diff = Math.abs(signed);
            const h = Math.floor(diff / 3600000), m = Math.floor(diff / 60000) % 60, s = Math.floor(diff / 1000) % 60;
            cd.textContent = (past ? '已超過後推 ' : '距最晚後推 ') + `${pad(h)}:${pad(m)}:${pad(s)}`;
            cd.style.color = past ? '#f87171' : (signed < 30 * 60000 ? '#fbbf24' : '#86efac');
        } else {
            cd.textContent = '距最晚後推 --:--:--';
            cd.style.color = '#d8c4ad';
        }
    }

    // ---- events ----
    box.querySelectorAll('.cf-type-btn').forEach(b => b.onclick = () => { state.type = b.dataset.type; updateTypeUI(); recompute(); });
    box.querySelectorAll('.cf-imode-btn').forEach(b => b.onclick = () => { state.inputMode = b.dataset.imode; updateInputModeUI(); recompute(); });
    $('cfBadge').onclick = () => {
        const cur = curfewUTC();
        state.mode = state.mode === 'zulu' ? 'local' : 'zulu';
        updateBadge();
        if (cur) renderCurfewFromUTC(cur);
        recompute();
    };
    box.addEventListener('input', (e) => {
        const el = e.target;
        if (!el.classList) return;
        if (el.classList.contains('cf-ntime')) el.value = fmtNTime(el.value);
        else if (el.classList.contains('cf-nint')) el.value = (el.value || '').replace(/\D/g, '').slice(0, 3);
        recompute();
    });
    box.addEventListener('change', (e) => { if (e.target && (e.target.id === 'cfDate' || e.target.id === 'cfTz' || e.target.id === 'cfOrgTz')) recompute(); });
    box.addEventListener('focusin', (e) => {
        const el = e.target;
        if (el && el.classList && (el.classList.contains('cf-ntime') || el.classList.contains('cf-nint')))
            setTimeout(() => { try { el.select(); } catch (_) {} }, 0);
    });
    $('cfAddBtn').onclick = addSector;
    $('cfRemoveBtn').onclick = removeSector;
    $('cfClearBtn').onclick = () => {
        box.querySelectorAll('.cf-block, .cf-trip').forEach(i => i.value = '');
        box.querySelectorAll('.cf-txo, .cf-txi').forEach(i => i.value = '15');
        box.querySelectorAll('.cf-ta-in').forEach(i => i.value = '01:00');
        $('cfTime').value = '';
        recompute();
    };
    $('resetCurfewBtn').onclick = () => {
        state.type = 'parking'; state.mode = 'zulu'; state.inputMode = 'block';
        while (state.sectorCount > 1) {
            box.querySelector(`.cf-sector[data-sec="${state.sectorCount}"]`).classList.add('hide');
            const ta = box.querySelector(`.cf-ta[data-ta="${state.sectorCount - 1}"]`); if (ta) ta.classList.add('hide');
            state.sectorCount--;
        }
        $('cfTz').value = '8'; $('cfOrgTz').value = '8';
        $('cfTkoTa').value = '01:00'; $('cfTkoTxo').value = '15';
        box.querySelectorAll('.cf-block, .cf-trip').forEach(i => i.value = '');
        box.querySelectorAll('.cf-txo, .cf-txi').forEach(i => i.value = '15');
        box.querySelectorAll('.cf-ta-in').forEach(i => i.value = '01:00');
        setDefaultDate(); $('cfTime').value = '';
        updateTypeUI(); updateBadge(); updateInputModeUI(); renderSectorButtons(); recompute();
    };

    // ---- init ----
    setDefaultDate();
    updateTypeUI();
    updateBadge();
    updateInputModeUI();
    renderSectorButtons();
    recompute();
    if (curfewClockInterval) clearInterval(curfewClockInterval);
    curfewClockInterval = setInterval(updateClock, 1000);
    updateClock();
}

// ==========================================
// ❄️ ICAO 寒冷溫度修正 (Altimetry)
// ==========================================
// RAB 6.10.1 Table 6.10 ICAO Cold Temperature Error Table（逐格對照 RAB，2026-11 校正 4 格）
const ALT_TEMPS = [0, -10, -20, -30, -40, -50];
const ALT_HEIGHTS = [0, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1500, 2000, 3000, 4000, 5000];
const ALT_TABLE = [
  [0, 20, 20, 30, 30, 40, 40, 50, 50, 60, 90, 120, 170, 230, 290],
  [0, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 290, 390, 490],
  [0, 30, 50, 60, 70, 90, 100, 120, 130, 140, 210, 280, 430, 570, 710],
  [0, 40, 60, 80, 100, 120, 130, 150, 170, 190, 280, 380, 570, 760, 950],
  [0, 50, 80, 100, 120, 150, 170, 190, 220, 240, 360, 480, 720, 970, 1210],
  [0, 60, 90, 120, 150, 180, 210, 240, 270, 300, 450, 600, 890, 1190, 1500]
];
// 查表＋雙線性內插，結果無條件進位到 10 ft（RAB Note i：表值皆進位至下一個 10 ft）。
// RAB 6.10.2：低於 0°C 才修正；0°C 以上回傳 0。
// 低於 −50°C 以 −50°C 計（偏少，畫面會警告）；高於 5000 ft 以 4000→5000 ft 的斜率外插（畫面會警告）。
function calculateCorrection(temp, elevation, altitude) {
  if (temp === '' || elevation === '' || altitude === '') return '';
  const t = parseFloat(temp), elev = parseFloat(elevation), alt = parseFloat(altitude);
  if (isNaN(t) || isNaN(elev) || isNaN(alt)) return '';
  const height = alt - elev;
  if (t >= 0 || height <= 0) return 0;

  const T = Math.max(-50, t);
  let ti = 0;
  while (ti < ALT_TEMPS.length - 2 && T < ALT_TEMPS[ti + 1]) ti++;
  const tr = (ALT_TEMPS[ti] - T) / (ALT_TEMPS[ti] - ALT_TEMPS[ti + 1]);   // 0 = 較暖列, 1 = 較冷列

  const valueAt = (row) => {
    const H = ALT_HEIGHTS;
    if (height >= H[H.length - 1]) {
      const n = H.length - 1;
      return row[n] + (row[n] - row[n - 1]) / (H[n] - H[n - 1]) * (height - H[n]);
    }
    let hi = 0;
    while (hi < H.length - 2 && height > H[hi + 1]) hi++;
    const hr = (height - H[hi]) / (H[hi + 1] - H[hi]);
    return row[hi] + hr * (row[hi + 1] - row[hi]);
  };
  const c = valueAt(ALT_TABLE[ti]) + tr * (valueAt(ALT_TABLE[ti + 1]) - valueAt(ALT_TABLE[ti]));
  return Math.ceil(c / 10 - 1e-9) * 10;
}

function calculateCorrectedFPA(temp, elevation, nominalFPA) {
  if (temp === '' || elevation === '' || nominalFPA === '') return '';
  const t = parseFloat(temp);
  const fpa = parseFloat(nominalFPA);
  
  if (isNaN(t) || isNaN(fpa) || t >= 15) return fpa.toFixed(2);
  
  const c1000 = calculateCorrection(temp, 0, 1000);
  if (c1000 === '') return '';
  
  const ratio = (1000 + c1000) / 1000;
  const fpaRad = fpa * (Math.PI / 180);
  const correctedFpaRad = Math.atan(ratio * Math.tan(fpaRad));
  
  return (correctedFpaRad * (180 / Math.PI)).toFixed(2);
}

// RAB 6.10.2 Guidelines for Cold Temperature Altitude Corrections（低於 0°C）
// cls：req 需修正｜cond 有條件需修正｜norec 不建議｜no 不需（無雷達時需修）｜ref 參考（RAB 未規定）
const ALT_NOTES = {
  i:   'Note i：無 ATC 雷達服務時，須進行高度修正。（Altitude correction is required when ATC radar service is not available.）',
  ii:  'Note ii：若 FMC 中 IF、IAF 高度編碼為「above」可產生穩定 CDFA 路徑至 FAP，不建議修正 IF、IAF。',
  iii: 'Note iii：以 FLS 或 FINAL APP 模式進場、實際外界溫度在航圖標示溫度範圍內時，可依航圖最低高度執行。',
  pa:  'ILS：若飛越 IF／IAF／FAF／FAP 且未接受雷達引導，須修正；已沿 G/S 下降中則不需。',
  ifap:'NPA：IF／IAF 有適用時須修正（if applicable）。',
  ref: 'RAB 6.10.2 未規定此項，修正量僅供參考。'
};
function getRabRule(type, rowId) {
  const R = (cls, label, notes) => ({ cls, label, notes });
  if (rowId === 'int' || rowId === 'maa') return R('no', '不需（無雷達須修）', ['i']);
  if (!['iaf', 'if', 'faf', 'da'].includes(rowId)) return R('ref', '參考', ['ref']);
  switch (type) {
    case 'NPA(2D)':
      return (rowId === 'iaf' || rowId === 'if') ? R('req', '需修正', ['ifap']) : R('req', '需修正', []);
    case 'APV-Baro(3D)':
      if (rowId === 'iaf' || rowId === 'if') return R('norec', '不建議', ['ii']);
      if (rowId === 'da') return R('no', '不需', ['iii']);
      return R('no', '不需', []);
    case 'PA (ILS)':
      return rowId === 'da' ? R('req', '需修正', []) : R('cond', '需修正（條件）', ['pa']);
  }
  return R('ref', '參考', ['ref']);
}
function toggleAltNote(id) {
  const el = document.getElementById(`alt-note-${id}`);
  if (el) el.hidden = !el.hidden;
}
// 溫度 ± 切換（iPhone 數字鍵盤沒有負號）
function toggleAltTempSign() {
  const el = document.getElementById('altTemp');
  if (!el) return;
  const v = parseFloat(el.value);
  if (isNaN(v)) {
    // 還沒輸入：先記住「負號」，接著輸入的數字自動變負值
    if (el.dataset.neg) { delete el.dataset.neg; el.placeholder = 'e.g. -10'; }
    else { el.dataset.neg = '1'; el.placeholder = '−'; }
  } else {
    el.value = String(-v); delete el.dataset.neg; el.placeholder = 'e.g. -10';
  }
  el.focus();
  recalculateAltimetryValues();
}

function setAltApproach(type, index) {
  document.getElementById('altAppType').value = type;
  const btns = document.querySelectorAll('#altimetryBox .app-toggle-btn');
  btns.forEach(b => b.classList.remove('active'));
  document.querySelector(`#altimetryBox .app-toggle-btn[data-type="${type}"]`).classList.add('active');
  
  const pill = document.getElementById('altAppPill');
  if(pill) pill.style.transform = `translateX(${index * 100}%)`;

  const notesBox = document.getElementById('altNotesBox');
  if (notesBox) {
    const keys = { 'NPA(2D)': ['ifap', 'i'], 'APV-Baro(3D)': ['ii', 'iii', 'i'], 'PA (ILS)': ['pa', 'i'] }[type] || ['i'];
    notesBox.innerHTML = `<strong>ℹ️ RAB 6.10.2 Notes · ${type}</strong>` + keys.map(k => `<div>${ALT_NOTES[k]}</div>`).join('');
    notesBox.classList.add('active');
  }
  recalculateAltimetryValues();
}

function updateAltimetry() { recalculateAltimetryValues(); }
function handleAltRowChange(id, value) { const row = altimetryRows.find(r => r.id === id); if(row) row.altitude = value; recalculateAltimetryValues(); }
function handleAltLabelChange(id, value) { const row = altimetryRows.find(r => r.id === id); if(row) row.label = value; }

function addAltCustomRow() {
  const newId = `custom-${Date.now()}`;
  altimetryRows.push({ id: newId, label: 'Custom', altitude: '', isCustom: true });
  renderAltimetryRows(); 
}

function removeAltRow(id) {
  altimetryRows = altimetryRows.filter(r => r.id !== id);
  renderAltimetryRows(); 
}

function recalculateAltimetryValues() {
  const tempEl = document.getElementById('altTemp');
  const elevEl = document.getElementById('altElev');
  const appTypeEl = document.getElementById('altAppType');
  const fpaEl = document.getElementById('altFpa');
  if (!tempEl || !elevEl || !appTypeEl || !fpaEl) return;

  // 溫度欄若用 ± 切成負號但還沒輸入數字，視為空
  let temp = tempEl.value;
  if (tempEl.dataset.neg && temp !== '' && parseFloat(temp) > 0) { temp = String(-parseFloat(temp)); tempEl.value = temp; delete tempEl.dataset.neg; tempEl.placeholder = 'e.g. -10'; }
  const elev = elevEl.value, appType = appTypeEl.value, fpa = fpaEl.value;
  const t = parseFloat(temp);

  const fpaRes = calculateCorrectedFPA(temp, elev, fpa);
  const altFpaResEl = document.getElementById('altFpaResult');
  if (altFpaResEl) altFpaResEl.textContent = fpaRes ? `${fpaRes}°` : '--°';

  // 溫度狀態提示
  const st = document.getElementById('altTempStatus');
  if (st) {
    if (temp === '' || isNaN(t)) { st.className = 'alt-status'; st.textContent = ''; }
    else if (t >= 0) { st.className = 'alt-status ok'; st.textContent = '0°C 以上：依 RAB 6.10.2 不需低溫修正'; }
    else if (t < -50) { st.className = 'alt-status warn'; st.textContent = '⚠️ 低於 −50°C 超出 Table 6.10 範圍，以 −50°C 計算（修正量偏少）'; }
    else { st.className = 'alt-status cold'; st.textContent = `低於 0°C：依 Table 6.10 修正（內插後進位至 10 ft）`; }
  }

  altimetryRows.forEach(row => {
    const correction = calculateCorrection(temp, elev, row.altitude);
    const hasCorrection = correction !== '' && correction !== 0;
    const correctedAlt = !hasCorrection ? (row.altitude || '') : (parseFloat(row.altitude) + correction);
    const height = parseFloat(row.altitude) - parseFloat(elev);
    const beyond = hasCorrection && height > 5000;

    const rule = getRabRule(appType, row.id);
    const chip = document.getElementById(`alt-chip-${row.id}`);
    if (chip) { chip.textContent = rule.label + (rule.notes.length ? ' ⓘ' : ''); chip.className = `alt-chip ${rule.cls}`; }
    const note = document.getElementById(`alt-note-${row.id}`);
    if (note) {
      const lines = rule.notes.map(k => ALT_NOTES[k]);
      if (beyond) lines.push('⚠️ 高於機場超過 5000 ft，超出 Table 6.10 範圍，修正量為外插估計。');
      note.innerHTML = lines.map(l => `<div>${l}</div>`).join('');
      if (!lines.length) note.hidden = true;
    }

    const badgeEl = document.getElementById(`alt-badge-${row.id}`);
    if (badgeEl) {
      badgeEl.textContent = hasCorrection ? `+${correction}${beyond ? ' ⚠️' : ''}` : '–';
      badgeEl.className = `alt-badge ${hasCorrection ? 'active' : 'inactive'}${beyond ? ' beyond' : ''}`;
    }
    const correctedEl = document.getElementById(`alt-corrected-${row.id}`);
    if (correctedEl) correctedEl.textContent = correctedAlt === '' ? '—' : correctedAlt;
  });
}

function renderAltimetryRows() {
  const container = document.getElementById('altRowsContainer');
  if (!container) return;
  container.innerHTML = '';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  altimetryRows.forEach(row => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'alt-row';
    const labelHtml = row.isCustom
      ? `<input type="text" class="alt-fix-edit" value="${esc(row.label)}" oninput="handleAltLabelChange('${row.id}', this.value)" aria-label="自訂名稱">`
      : `<span class="alt-fix-name">${esc(row.label)}</span>`;
    const removeBtnHtml = row.isCustom ? `<button type="button" class="alt-remove" onclick="removeAltRow('${row.id}')" aria-label="刪除此列">×</button>` : '';

    rowDiv.innerHTML = `
      <div class="alt-fix">${labelHtml}<button type="button" id="alt-chip-${row.id}" class="alt-chip" onclick="toggleAltNote('${row.id}')"></button>${removeBtnHtml}</div>
      <div class="alt-in"><input type="number" inputmode="numeric" class="app-text-input" value="${esc(row.altitude)}" oninput="handleAltRowChange('${row.id}', this.value)" placeholder="Altitude" aria-label="${esc(row.label)} 高度 (ft)"></div>
      <div class="alt-corr"><span id="alt-badge-${row.id}" class="alt-badge inactive">–</span></div>
      <div class="alt-out"><span id="alt-corrected-${row.id}" class="alt-readonly-input">—</span></div>
      <div id="alt-note-${row.id}" class="alt-note" hidden></div>
    `;
    container.appendChild(rowDiv);
  });
  recalculateAltimetryValues();
}

function resetAltimetryCalculator() {
  const altElev = document.getElementById('altElev');
  const altTemp = document.getElementById('altTemp');
  const altFpa = document.getElementById('altFpa');
  
  if(altElev) altElev.value = '';
  if(altTemp) { altTemp.value = ''; delete altTemp.dataset.neg; altTemp.placeholder = 'e.g. -10'; }
  if(altFpa) altFpa.value = '3.0';
  
  altimetryRows = [
    { id: 'msa', label: 'MSA', altitude: '', isCustom: false },
    { id: 'iaf', label: 'IAF', altitude: '', isCustom: false },
    { id: 'if', label: 'IF', altitude: '', isCustom: false },
    { id: 'int', label: 'Intercept', altitude: '', isCustom: false },
    { id: 'faf', label: 'FAF/FAP', altitude: '', isCustom: false },
    { id: 'da', label: 'DA/MDA', altitude: '', isCustom: false },
    { id: 'maa', label: 'MAA', altitude: '', isCustom: false },
    { id: 'eo', label: 'EO ACC', altitude: '', isCustom: false }
  ];

  setAltApproach('NPA(2D)', 0);
  renderAltimetryRows(); 
}

// ==========================================
// 📡 NOTAM Radar 核心邏輯 (極速雙引擎版)
// ==========================================
function initNotamRadar() {
    if (notamMapInstance !== null) {
        notamMapInstance.remove();
        notamMapInstance = null;
    }

    const mapContainer = document.getElementById('notam-map');
    if (!mapContainer) return;

    notamMapInstance = L.map('notam-map', { zoomControl: false }).setView([25.03, 121.5], 6);
    L.control.zoom({ position: 'bottomright' }).addTo(notamMapInstance);
    // 底圖：改用 OpenStreetMap 官方圖磚（免 API key，避免 CARTO 未帶金鑰的浮水印）。
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19
    }).addTo(notamMapInstance);

    notamActiveLayers = [];
    notamFeatures = [];
    notamRoutes = [];
    atcRouteLayers = [];
    renderNotamList();
    renderNotamRoutes();

    const btnProcess = document.getElementById('btn-process-notam');
    if (btnProcess) btnProcess.onclick = processNotamData;

    const btnClear = document.getElementById('btn-clear-notam');
    if (btnClear) btnClear.onclick = clearNotamAll;

    const btnRoute = document.getElementById('btn-draw-route');
    // 航路具現化已封存（notam.html 內以 <template> 隱藏）；按鈕不存在時不預載航點資料庫
    if (btnRoute) {
        btnRoute.onclick = drawAtcRoute;
        loadAtcWaypointDB();  // 預先載入航點資料庫
    }
}

// ──────────────────────────────────────────
// 座標解讀：DMS / 度分 / 十進位 → 十進位度
// 支援 DDMMSS.ss 小數秒、DDMM[.mm] 度分、純十進位度
// ──────────────────────────────────────────
function dmsToDecimal(numStr, dir) {
    const isLat = (dir === 'N' || dir === 'S');
    const nums = String(numStr).replace(/\s+/g, '');
    const dotIdx = nums.indexOf('.');
    const intPart = dotIdx === -1 ? nums : nums.slice(0, dotIdx);
    const frac = dotIdx === -1 ? '' : nums.slice(dotIdx); // 含小數點
    const degLen = isLat ? 2 : 3;                          // 緯度 DD、經度 DDD
    let dec = NaN;

    if (intPart.length <= degLen) {
        // 純度數 (可帶小數)，如 25 / 121.5
        dec = parseFloat(intPart + frac);
    } else if (intPart.length <= degLen + 2) {
        // 度分 DDMM[.mm]
        const d = parseFloat(intPart.slice(0, degLen));
        const m = parseFloat(intPart.slice(degLen) + frac);
        dec = d + m / 60;
    } else {
        // 度分秒 DDMMSS[.ss]
        const d = parseFloat(intPart.slice(0, degLen));
        const m = parseFloat(intPart.slice(degLen, degLen + 2));
        const s = parseFloat(intPart.slice(degLen + 2) + frac);
        dec = d + m / 60 + s / 3600;
    }

    if (isNaN(dec)) return NaN;
    return (dir === 'S' || dir === 'W') ? -dec : dec;
}

// 從一段文字萃取所有「成對」座標，回傳含原文位置 index 供圓心定位
function extractCoordinates(text) {
    // 換行 / tab 收斂為空白，讓被換行拆開的座標 (lat↵lng) 能接回
    let s = text.replace(/[\r\n\t]+/g, ' ');
    // 前置方向格式 N2503 E12130 → 轉為後置 2503N 12130E
    s = s.replace(/\b([NS])\s*(\d{3,7}(?:\.\d+)?)\s+([EW])\s*(\d{3,7}(?:\.\d+)?)/g, '$2$1 $4$3');

    const results = [];
    // 後置方向，允許 lat/lng 之間有空白、逗號、斜線、破折號
    const pairRe = /(\d{2,6}(?:\.\d+)?)\s*([NS])[\s,/–—-]*(\d{2,7}(?:\.\d+)?)\s*([EW])/g;
    let m;
    while ((m = pairRe.exec(s)) !== null) {
        const lat = dmsToDecimal(m[1], m[2]);
        const lng = dmsToDecimal(m[3], m[4]);
        if (!isNaN(lat) && !isNaN(lng) &&
            lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            results.push({ lat, lng, index: m.index });
        }
    }
    return results;
}

// ──────────────────────────────────────────
// NOTAM 分類定義 (顏色 / 標籤 / 偵測關鍵字)
// ──────────────────────────────────────────
const NOTAM_CATEGORIES = {
    restricted: { label: '限航/演習', color: '#dc2626', keywords: /AIR\s*EXER|\bEXER\b|AIRSPACE\s+BLOCK|BLOCKED\s+AREA|RESTRICT|PROHIBIT|DANGER\s+AREA|FIRING|\bFRNG\b|GUNNERY|\bMIL\b|MILITARY|MISSILE|RESERVATION/i },
    uav:        { label: 'UAV/無人機', color: '#ea580c', keywords: /\bUAV\b|UNMANNED|\bDRONE\b|\bRPAS\b/i },
    obstacle:   { label: '障礙物',     color: '#7c3aed', keywords: /\bCRANE\b|\bOBST\b|OBSTACLE|\bTOWER\b|\bMAST\b|ANTENNA|WINDMILL|WIND\s+TURBINE|\bRIG\b/i },
    area:       { label: '一般區域',   color: '#2563eb', keywords: null }
};

// 航路/航跡：PACOTS、NAT track、CDR 等，不應填成多邊形
const NOTAM_ROUTE_RE = /\bPACOTS\b|\bTDM\b|\bTRK\b|\bTRACK\b|FLEX\s+ROUTE|\bNAR\b|\bCDR\b|RTS\//i;
// 區域關鍵字：用於判斷未封閉的座標串是否仍應視為區域
const NOTAM_AREA_RE = /\bAREA\b|BOUNDED\s+BY|AIRSPACE|DEFINED\s+AS|LATERAL|RESERVATION|\bLIMITS\b/i;

function categorizeNotam(text) {
    for (const key of ['restricted', 'uav', 'obstacle']) {
        if (NOTAM_CATEGORIES[key].keywords.test(text)) return key;
    }
    return 'area';
}

// 兩點是否幾乎相同 (用於封閉環偵測)
function coordsNear(a, b) {
    return Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lng - b.lng) < 1e-4;
}

// 把座標串切成多個環：遇到「回到環起點」即封閉並另起新環
// 可正確拆出一則 NOTAM 內的多個區塊 (如 BLOCK1 / BLOCK2)
function buildRings(coords) {
    const rings = [];
    let cur = [];
    for (const c of coords) {
        if (cur.length >= 3 && coordsNear(c, cur[0])) {
            cur.push(c);
            rings.push({ closed: true, pts: cur });
            cur = [];
        } else {
            cur.push(c);
        }
    }
    if (cur.length) rings.push({ closed: false, pts: cur });
    return rings;
}

// 以台灣 (約 121°E) 為基準，把經度攤平到 [REF-180, REF+180]。
// 使美洲等西經地物顯示在台灣「右側」(如 122°W → 238°)，
// 地圖以太平洋為中心、範圍緊湊，且自動處理跨換日線的區域連線。
const NOTAM_REF_LNG = 121;
function pacifyLng(lng) {
    let v = lng;
    while (v - NOTAM_REF_LNG > 180) v -= 360;
    while (v - NOTAM_REF_LNG < -180) v += 360;
    return v;
}
function pacify(ll) { return [ll[0], pacifyLng(ll[1])]; }
function pacifyAll(arr) { return arr.map(pacify); }


// 把整份 bulletin 依「NOTAM 編號」切成一則一則
function splitBulletin(text) {
    const lines = text.split(/\r?\n/);
    const idRe = /^\s*((?:[A-Z]{1,2}|\d[A-Z])\d{1,4}\/\d{2})\b/;
    const blocks = [];
    let cur = null;
    for (const line of lines) {
        const m = line.match(idRe);
        if (m) {
            if (cur) blocks.push(cur);
            cur = { id: m[1], lines: [line] };
        } else if (cur) {
            cur.lines.push(line);
        }
    }
    if (cur) blocks.push(cur);
    return blocks.map(b => ({ id: b.id, raw: b.lines.join('\n') }));
}

// 偵測半徑 (5NM RADIUS / RADIUS OF 5NM / 5 KM RDS)
function detectRadius(block) {
    const re = /(\d+(?:\.\d+)?)\s*(NM|KM)\s*(?:RADIUS|RDS)|(?:RADIUS|RDS)\s*(?:OF\s*)?(\d+(?:\.\d+)?)\s*(NM|KM)/i;
    const m = re.exec(block);
    if (!m) return null;
    const value = parseFloat(m[1] || m[3]);
    const unit = (m[2] || m[4]).toUpperCase();
    return { value, unit, meters: value * (unit === 'NM' ? 1852 : 1000) };
}

// 圓心：優先取 "CENTRED/CENTERED ON/AT、CENTER" 之後的座標，否則第一個座標
function pickRadiusCenter(block, coords) {
    const norm = block.replace(/[\r\n\t]+/g, ' ');
    const idx = norm.search(/CENT[A-Z]*\s+(?:ON|AT)?\s*\d{2,}[NS]/i);
    if (idx >= 0) {
        const after = coords.filter(c => c.index >= idx);
        if (after.length) return [after[0].lat, after[0].lng];
    }
    return [coords[0].lat, coords[0].lng];
}

// 高度帶：F) 下限 G) 上限，或 SFC-FL450 / SFC-10000FT
function extractAltitude(block) {
    const fg = block.match(/F\)\s*([A-Z0-9]+(?:\s+(?:AMSL|AGL|MSL))?)\s+G\)\s*([A-Z0-9]+(?:\s+(?:AMSL|AGL|MSL))?)/i);
    if (fg) return `${fg[1].trim()} ～ ${fg[2].trim()}`;
    const band = block.match(/\b(SFC|GND|\d{2,5}\s*FT(?:\s*(?:AMSL|AGL))?|FL\d{2,3})\s*[-–]\s*(\d{2,5}\s*FT(?:\s*(?:AMSL|AGL))?|FL\d{2,3})\b/i);
    if (band) return `${band[1].replace(/\s+/g, '').trim()} ～ ${band[2].replace(/\s+/g, '').trim()}`;
    return '';
}

// 生效時間
function extractValidity(block) {
    const m = block.match(/VALID(?:ITY)?:\s*([0-9A-Z]{4,12}\s*-\s*[0-9A-Z]{3,12})/i);
    return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

// 摘要：去 HTML 標籤與座標、收斂空白後取前段
function buildSummary(raw, id) {
    let s = raw.replace(/<\/?[a-z][^>]*>/gi, ' ');
    s = s.replace(/\b\d{2,7}(?:\.\d+)?[NS][\s,/–—-]*\d{2,7}(?:\.\d+)?[EW]\b/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    if (s.startsWith(id)) s = s.slice(id.length).trim();
    return s;
}

function popupHtml(id, category, geomDesc, altText, validText, summary, ll) {
    const cat = NOTAM_CATEGORIES[category];
    let h = `<div style="min-width:210px">`;
    h += `<div style="font-weight:700;font-size:14px;color:#4a3627;margin-bottom:4px">${id}`;
    h += ` <span style="background:${cat.color};color:#fff;font-size:10px;padding:1px 6px;border-radius:8px;margin-left:4px">${cat.label}</span></div>`;
    h += `<div style="font-size:12px;color:#6b5847">${geomDesc}</div>`;
    if (ll) h += `<div style="font-size:11px;color:#8b7355">中心: ${ll[0].toFixed(4)}, ${ll[1].toFixed(4)}</div>`;
    if (altText) h += `<div style="font-size:12px;color:#6b5847">高度: ${altText}</div>`;
    if (validText) h += `<div style="font-size:11px;color:#8b7355">生效: ${validText}</div>`;
    if (summary) h += `<div style="font-size:11px;color:#78716c;margin-top:5px;line-height:1.5;border-top:1px solid #eee;padding-top:5px;max-height:4.6em;overflow-y:auto;-webkit-overflow-scrolling:touch">${summary}</div>`;
    h += `</div>`;
    return h;
}

function processNotamData() {
    const inputEl = document.getElementById('notamInput');
    if (!inputEl || !notamMapInstance) return;
    const input = inputEl.value;
    if (!input.trim()) return;

    // 累加模式：不清除既有圖徵，讓多則 NOTAM 逐一疊加。
    // 「清空重置」才會全部清掉。
    let blocks = splitBulletin(input);
    if (blocks.length === 0) blocks = [{ id: 'NOTAM', raw: input }];

    blocks.forEach(block => {
        const coords = extractCoordinates(block.raw);
        if (coords.length === 0) return;

        const radius = detectRadius(block.raw);
        const catKey = categorizeNotam(block.raw);             // restricted/uav/obstacle/area
        const rings = buildRings(coords);
        const hasClosed = rings.some(r => r.closed && r.pts.length >= 4);
        const isArea = NOTAM_AREA_RE.test(block.raw);
        const validText = extractValidity(block.raw);

        // 航路/航跡 (PACOTS/NAT/CDR…)：不繪於地圖，改收進頁面下方文字欄位
        const isRoute = !radius && !hasClosed && catKey !== 'obstacle' && NOTAM_ROUTE_RE.test(block.raw);
        if (isRoute) {
            notamRoutes.push({ id: block.id, count: coords.length, validText, text: buildRouteText(block.raw, block.id) });
            return;
        }

        const category = catKey;
        const color = NOTAM_CATEGORIES[category].color;
        const altText = extractAltitude(block.raw);
        const summary = buildSummary(block.raw, block.id);
        const layers = [];
        let geomLabel = '';

        // ll 傳入原始座標：繪圖位置以台灣為基準攤平 (pacify)，popup 仍顯示原始經緯度
        const mkMarker = (ll, desc) => {
            const mk = L.circleMarker(pacify(ll), { radius: 6, color, fillColor: color, fillOpacity: 0.85, weight: 2 });
            mk.bindPopup(popupHtml(block.id, category, desc, altText, validText, summary, ll));
            return mk;
        };
        const mkVertex = (ll) => L.circleMarker(pacify(ll), { radius: 3, color, fillColor: '#fff', fillOpacity: 1, weight: 1.5 });

        if (radius) {
            // 圓形範圍
            const center = pickRadiusCenter(block.raw, coords);
            const circle = L.circle(pacify(center), { color, fillColor: color, fillOpacity: 0.2, weight: 2, dashArray: '6,5', radius: radius.meters });
            circle.bindPopup(popupHtml(block.id, category, `圓形範圍 · 半徑 ${radius.value} ${radius.unit}`, altText, validText, summary, center));
            layers.push(circle);
            geomLabel = `圓 ${radius.value}${radius.unit}`;
        } else if (catKey === 'obstacle') {
            // 障礙物：每點各自獨立 marker
            coords.forEach((c, i) => layers.push(mkMarker([c.lat, c.lng], `障礙物點 ${i + 1}/${coords.length}`)));
            geomLabel = `障礙物 ×${coords.length}`;
        } else {
            // 依封閉環拆分：封閉環或有區域關鍵字 → 多邊形；其餘 → 離散點
            let polyCount = 0, ptCount = 0;
            rings.forEach(ring => {
                const lls = ring.pts.map(c => [c.lat, c.lng]);
                if ((ring.closed && lls.length >= 4) || (isArea && lls.length >= 3)) {
                    const poly = L.polygon(pacifyAll(lls), { color, fillColor: color, fillOpacity: 0.18, weight: 2.5 });
                    poly.bindPopup(popupHtml(block.id, category, `多邊形 · ${lls.length} 頂點`, altText, validText, summary));
                    layers.push(poly);
                    lls.forEach(ll => layers.push(mkVertex(ll)));
                    polyCount++;
                } else {
                    lls.forEach((ll, i) => { layers.push(mkMarker(ll, `點位 ${i + 1}`)); ptCount++; });
                }
            });
            geomLabel = polyCount && ptCount ? `多邊形 ×${polyCount} + 點 ×${ptCount}`
                : polyCount ? (polyCount > 1 ? `多邊形 ×${polyCount}` : `多邊形 ${rings[0].pts.length}點`)
                : `點位 ×${ptCount}`;
        }

        layers.forEach(l => { l.addTo(notamMapInstance); notamActiveLayers.push(l); });
        const group = L.featureGroup(layers);
        notamFeatures.push({ id: block.id, category, color, layers, bounds: group.getBounds(), geomLabel, altText, visible: true });
    });

    renderNotamList();
    renderNotamRoutes();

    // 自動縮放只看「目前顯示」的圖徵，避免被離群點拉太遠
    const b = L.latLngBounds([]);
    notamFeatures.forEach(f => { if (f.visible && f.bounds && f.bounds.isValid()) b.extend(f.bounds); });
    if (b.isValid()) {
        notamMapInstance.fitBounds(b, { padding: [40, 40] });
    }

    // 掃描後一律清空輸入框，等待下一則
    inputEl.value = '';
    inputEl.focus();
}

// ──────────────────────────────────────────
// 已偵測 NOTAM 清單側欄
// ──────────────────────────────────────────
function renderNotamList() {
    const box = document.getElementById('notam-results');
    if (!box) return;

    if (notamFeatures.length === 0) {
        box.innerHTML = `<div class="notam-results-empty">尚無偵測結果。貼上 NOTAM 文本後按「座標掃描」。</div>`;
        return;
    }

    let html = `<div class="notam-results-head">已偵測 ${notamFeatures.length} 則可繪製 NOTAM</div>`;
    notamFeatures.forEach((f, i) => {
        html += `<div class="notam-result-item" data-idx="${i}">`;
        html += `<input type="checkbox" class="notam-result-chk" data-idx="${i}" ${f.visible ? 'checked' : ''}>`;
        html += `<span class="notam-result-dot" style="background:${f.color}"></span>`;
        html += `<span class="notam-result-id">${f.id}</span>`;
        html += `<span class="notam-result-geom">${f.geomLabel}${f.altText ? ' · ' + f.altText : ''}</span>`;
        html += `</div>`;
    });
    box.innerHTML = html;

    box.querySelectorAll('.notam-result-item').forEach(el => {
        el.addEventListener('click', e => {
            if (e.target.classList.contains('notam-result-chk')) return;
            focusNotamFeature(parseInt(el.dataset.idx, 10));
        });
    });
    box.querySelectorAll('.notam-result-chk').forEach(chk => {
        chk.addEventListener('change', () => toggleNotamFeature(parseInt(chk.dataset.idx, 10), chk.checked));
    });
}

function focusNotamFeature(idx) {
    const f = notamFeatures[idx];
    if (!f || !notamMapInstance || !f.bounds || !f.bounds.isValid()) return;
    if (!f.visible) { f.visible = true; f.layers.forEach(l => l.addTo(notamMapInstance)); renderNotamList(); }
    notamMapInstance.fitBounds(f.bounds, { padding: [60, 60], maxZoom: 12 });
    const first = f.layers[0];
    if (first && first.openPopup) first.openPopup();
}

function toggleNotamFeature(idx, on) {
    const f = notamFeatures[idx];
    if (!f) return;
    f.visible = on;
    f.layers.forEach(l => { if (on) l.addTo(notamMapInstance); else notamMapInstance.removeLayer(l); });
}

// ──────────────────────────────────────────
// 航路/航跡文字欄位 (頁面下方，不繪於地圖)
// ──────────────────────────────────────────
function escNotamHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 航跡文字：去 HTML 標籤、收斂空白、去掉開頭的編號與 VALID (另外欄位顯示)
function buildRouteText(raw, id) {
    let s = raw.replace(/<\/?[a-z][^>]*>/gi, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    if (s.startsWith(id)) s = s.slice(id.length).trim();
    s = s.replace(/^VALID(?:ITY)?:\s*[0-9A-Z]+\s*-\s*[0-9A-Z]+\s*/i, '');
    return s.length > 800 ? s.slice(0, 800) + '…' : s;
}

function renderNotamRoutes() {
    const box = document.getElementById('notam-routes');
    if (!box) return;

    if (notamRoutes.length === 0) {
        box.style.display = 'none';
        box.innerHTML = '';
        return;
    }
    box.style.display = '';

    // 下拉式 (預設收合)：點擊標題列才展開
    let html = `<details class="notam-routes-details">`;
    html += `<summary class="notam-routes-head"><span class="notam-routes-caret">▶</span>航路 / 航跡 — ${notamRoutes.length} 則（不繪於地圖，點此展開）</summary>`;
    html += `<div class="notam-routes-list">`;
    notamRoutes.forEach(r => {
        html += `<div class="notam-route-item">`;
        html += `<div class="notam-route-meta">`;
        html += `<span class="notam-route-id">${escNotamHtml(r.id)}</span>`;
        html += `<span class="notam-route-geom">航路/航跡 · ${r.count} 點</span>`;
        if (r.validText) html += `<span class="notam-route-valid">VALID: ${escNotamHtml(r.validText)}</span>`;
        html += `</div>`;
        html += `<div class="notam-route-body">${escNotamHtml(r.text)}</div>`;
        html += `</div>`;
    });
    html += `</div></details>`;
    box.innerHTML = html;
}

function clearNotamAll() {
    if (notamMapInstance) {
        notamActiveLayers.forEach(l => notamMapInstance.removeLayer(l));
        atcRouteLayers.forEach(l => notamMapInstance.removeLayer(l));
        notamMapInstance.setView([25.03, 121.5], 6);
    }
    notamActiveLayers = [];
    notamFeatures = [];
    notamRoutes = [];
    atcRouteLayers = [];
    renderNotamList();
    renderNotamRoutes();
    const inputEl = document.getElementById('notamInput');
    if (inputEl) inputEl.value = '';
    const routeEl = document.getElementById('routeInput');
    if (routeEl) routeEl.value = '';
    const routeStatus = document.getElementById('route-status');
    if (routeStatus) routeStatus.innerHTML = '';
}

// ==========================================
// ✈️ ATC 航路具現化 (Route Visualization)
// ==========================================
// 貼上一段 ATC Route，例如：
//   RCTP CHALI1B CHALI T3 MKG A1 KADLO T1 KAPLI DCT MADRU DCT SULUX ... VTBS
// 依 data/waypoints.json 逐點查座標，將航路以折線畫在地圖上。
// 航路代號 (T3/A1/Y20…) 與 DCT 為連接元素，資料庫查無即略過；
// SID/STAR 程序 (CHALI1B/EASTE1C) 會退回去掉程序序號的基本航點 (CHALI/EASTE)。

// 載入航點資料庫 (只載一次，之後重用)
function loadAtcWaypointDB() {
    if (atcWaypointDB || atcWaypointDBLoading) return atcWaypointDBLoading;
    atcWaypointDBLoading = fetch('data/waypoints.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(doc => { atcWaypointDB = doc.points || {}; return atcWaypointDB; })
        .catch(err => { console.error('航點資料庫載入失敗:', err); atcWaypointDB = {}; return atcWaypointDB; });
    return atcWaypointDBLoading;
}

// 把一段 ATC route 拆成 token，去掉速度/高度後綴 (…/M082F400) 與括號備註
function tokenizeRoute(text) {
    return text
        .replace(/[\r\n\t]+/g, ' ')
        .split(/\s+/)
        .map(t => t.split('/')[0].trim().toUpperCase())  // IKELA/M082F400 -> IKELA
        .filter(Boolean);
}

// 於資料庫解析單一 token；查無回傳 null (視為航路代號/DCT 而略過)
function resolveWaypoint(token, db) {
    if (token === 'DCT' || token === 'SID' || token === 'STAR') return null;
    if (db[token]) return { name: token, ...db[token] };
    // SID/STAR：去掉結尾的程序序號 (數字[+字母])，如 CHALI1B -> CHALI、EASTE1C -> EASTE
    if (token.length >= 5) {
        const base = token.replace(/\d+[A-Z]?$/, '');
        if (base.length >= 3 && db[base]) return { name: base, ...db[base] };
    }
    return null;
}

function drawAtcRoute() {
    const inputEl = document.getElementById('routeInput');
    const statusEl = document.getElementById('route-status');
    if (!inputEl || !notamMapInstance) return;
    const raw = inputEl.value.trim();
    if (!raw) return;

    loadAtcWaypointDB().then(db => {
        // 清掉舊航路
        atcRouteLayers.forEach(l => notamMapInstance.removeLayer(l));
        atcRouteLayers = [];

        const tokens = tokenizeRoute(raw);
        const pts = [];        // 解析成功的點
        const missing = [];    // 查無座標、但看起來像航點的 token
        const seenMissing = new Set();

        tokens.forEach(tok => {
            const wp = resolveWaypoint(tok, db);
            if (wp) {
                // 避免連續重複點 (如 SID 名與其基本航點相鄰)
                const last = pts[pts.length - 1];
                if (!last || last.name !== wp.name) pts.push(wp);
            } else if (/^[A-Z]{3,5}\d{0,2}$/.test(tok) && tok !== 'DCT' &&
                       !/^[A-Z]\d{1,3}$/.test(tok) && !seenMissing.has(tok)) {
                // 排除航路代號 (單字母+數字，如 A1/T3/Y20)，其餘視為缺漏航點
                missing.push(tok);
                seenMissing.add(tok);
            }
        });

        if (pts.length < 2) {
            if (statusEl) statusEl.innerHTML =
                `<span style="color:#dc2626">無法繪製：僅解析到 ${pts.length} 個航點` +
                (missing.length ? `，缺漏：${missing.join(', ')}` : '') + '</span>';
            return;
        }

        const latlngs = pts.map(p => pacify([p.lat, p.lng]));

        // 航路折線 (橘色虛線，與 NOTAM 圖徵區隔)
        const line = L.polyline(latlngs, { color: '#f59e0b', weight: 3, opacity: 0.9, dashArray: '1,0' });
        line.addTo(notamMapInstance);
        atcRouteLayers.push(line);

        // 各航點標記：起點/終點用機場圖示色、途中航點用小圓點
        pts.forEach((p, i) => {
            const isEnd = (i === 0 || i === pts.length - 1);
            const isApt = (p.type === 'airport');
            const mk = L.circleMarker(pacify([p.lat, p.lng]), {
                radius: (isEnd || isApt) ? 6 : 4,
                color: '#b45309',
                fillColor: (isEnd || isApt) ? '#f59e0b' : '#fff',
                fillOpacity: 1, weight: 2
            });
            mk.bindPopup(
                `<div style="min-width:150px"><div style="font-weight:700;color:#92400e">${p.name}` +
                `<span style="background:#f59e0b;color:#fff;font-size:10px;padding:1px 6px;border-radius:8px;margin-left:6px">` +
                `${isApt ? '機場' : '航點'} ${i + 1}/${pts.length}</span></div>` +
                `<div style="font-size:11px;color:#8b7355;margin-top:2px">${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}</div>` +
                (p.src ? `<div style="font-size:10px;color:#a8a29e">來源: ${escNotamHtml(p.src)}</div>` : '') + `</div>`
            );
            const label = L.tooltip({ permanent: true, direction: 'top', className: 'atc-wp-label', offset: [0, -4] })
                .setContent(p.name);
            mk.bindTooltip(label);
            mk.addTo(notamMapInstance);
            atcRouteLayers.push(mk);
        });

        // 自動縮放至航路範圍
        notamMapInstance.fitBounds(line.getBounds(), { padding: [50, 50] });

        if (statusEl) {
            let msg = `<span style="color:#059669">已繪製航路：${pts.length} 個航點</span>`;
            if (missing.length) {
                msg += `<br><span style="color:#dc2626">⚠ 資料庫查無 ${missing.length} 點（已跳過）：${missing.join(', ')}</span>` +
                       `<br><span style="color:#8b7355;font-size:11px">把含這些航點的 OFP 餵給我，即可補進資料庫。</span>`;
            }
            statusEl.innerHTML = msg;
        }
    });
}
