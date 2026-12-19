// Pilot Logbook GAS 後端 V6.0
// - 密鑰驗證：讀寫都要帶 key（存在「指令碼屬性」LOGBOOK_KEY，不寫在程式碼裡）
// - 寫入回傳 ok，前端確認成功才移出待上傳清單
// - LockService：同時多筆寫入不會互相覆蓋
// - 每週自動備份整份試算表到 Google Drive「Logbook Backups」資料夾（保留最近 12 份）
//
// 第一次安裝：上方函式選單選 setupLogbook → 執行 → 同意權限 →
//            在「執行記錄」複製密鑰 → 部署 → 管理部署 → 編輯 → 版本選「新版本」→ 部署

var BACKUP_FOLDER = 'Logbook Backups';
var BACKUP_KEEP = 12;

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function authorized_(e) {
  var key = PropertiesService.getScriptProperties().getProperty('LOGBOOK_KEY');
  if (!key) return false; // 尚未執行 setupLogbook：一律拒絕，避免裸奔
  return e && e.parameter && String(e.parameter.key || '') === key;
}

// ===== 一次性設定：產生密鑰 + 建立每週備份排程 + 先備份一次 =====
function setupLogbook() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('LOGBOOK_KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    props.setProperty('LOGBOOK_KEY', key);
  }
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'backupLogbook') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('backupLogbook').timeBased().everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(3).create();
  backupLogbook();
  Logger.log('✅ 設定完成。Logbook 密鑰（每台手機第一次開 Logbook 時輸入）：' + key);
}

// 想換密鑰時執行（所有手機要重新輸入）
function resetLogbookKey() {
  PropertiesService.getScriptProperties().deleteProperty('LOGBOOK_KEY');
  setupLogbook();
}

function backupLogbook() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var folders = DriveApp.getFoldersByName(BACKUP_FOLDER);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(BACKUP_FOLDER);
  var stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HHmm');
  DriveApp.getFileById(ss.getId()).makeCopy('Logbook backup ' + stamp, folder);

  var files = [];
  var it = folder.getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  files.slice(BACKUP_KEEP).forEach(function (f) { f.setTrashed(true); });
}

// ===== 讀取 =====
function doGet(e) {
  if (!authorized_(e)) return json_({ error: 'unauthorized' });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var result = { flights: [], aircrafts: [], pilots: [] };

  var flightSheet = ss.getSheetByName("FlightLogs");
  if (flightSheet) result.flights = getSheetData(flightSheet);

  var acftSheet = ss.getSheetByName("Aircrafts");
  if (acftSheet) result.aircrafts = getSheetData(acftSheet);

  var pilotSheet = ss.getSheetByName("Pilots");
  if (pilotSheet) result.pilots = getSheetData(pilotSheet);

  return json_(result);
}

function getSheetData(sheet) {
  var data = sheet.getDataRange().getDisplayValues();
  if (data.length < 2) return [];
  var headers = data[0];
  var idxCol = headers.indexOf("index");
  var list = [];
  var backfills = []; // 要寫回表格的 {row, uuid}
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) obj[headers[j]] = data[i][j];
    if (!obj.index) {
      var uuid = Utilities.getUuid();
      obj.index = uuid;
      // 只有當這張表真的有 index 欄時，才把新 id 永久寫回，避免每次讀取又變一個
      if (idxCol !== -1) backfills.push({ row: i + 1, value: uuid });
    }
    list.push(obj);
  }
  if (idxCol !== -1 && backfills.length > 0) {
    backfills.forEach(function (b) { sheet.getRange(b.row, idxCol + 1).setValue(b.value); });
  }
  return list;
}

// ===== 寫入 =====
function doPost(e) {
  if (!authorized_(e)) return json_({ ok: false, error: 'unauthorized' });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ ok: false, error: 'busy' }); // 前端保留在佇列，稍後重試
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var action = e.parameter.action || 'create';

    // 新增 Pilot
    if (action === 'add_pilot') {
      var pSheet = ss.getSheetByName("Pilots");
      var pHeaders = pSheet.getDataRange().getValues()[0];
      var pData = pHeaders.map(function (h) { return e.parameter[h] || ''; });
      pSheet.appendRow(pData);
      return json_({ ok: true, status: "pilot_added" });
    }

    var sheet = ss.getSheetByName("FlightLogs");
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var indexId = e.parameter.index;
    var indexColPos = headers.indexOf("index");

    var rowIndex = -1;
    if (indexColPos !== -1 && indexId) {
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][indexColPos]) === String(indexId)) { rowIndex = i + 1; break; }
      }
    }

    // create 與 update 統一為 upsert：已存在就更新該列，不存在才新增
    if (action === 'create' || action === 'update') {
      var rowData = headers.map(function (h) { return h === 'key' ? '' : (e.parameter[h] || ''); });
      if (rowIndex !== -1) {
        sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowData]);
        return json_({ ok: true, status: "upserted", mode: "updated" });
      }
      sheet.insertRowBefore(2); // 最新航班插在最上方
      sheet.getRange(2, 1, 1, headers.length).setValues([rowData]);
      return json_({ ok: true, status: "upserted", mode: "created" });
    }

    // 刪除航班（找不到也回成功，視為已刪除）
    if (action === 'delete') {
      if (rowIndex !== -1) sheet.deleteRow(rowIndex);
      return json_({ ok: true, status: "deleted" });
    }

    return json_({ ok: false, error: "invalid action" });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ===== 一次性整理工具（原樣保留）：拆開目前工作表的合併儲存格並清除底色 =====
function unmergeAndCleanUp() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var range = sheet.getDataRange();
  var mergedRanges = range.getMergedRanges();

  if (mergedRanges.length === 0) {
    SpreadsheetApp.getUi().alert('報告！目前表中已無任何合併儲存格，看來資料已經獲得自由了。');
    return;
  }

  for (var i = 0; i < mergedRanges.length; i++) {
    var targetRange = mergedRanges[i];
    targetRange.breakApart();
    targetRange.setBackground(null);
  }

  SpreadsheetApp.getUi().alert('任務達成！已成功將 ' + mergedRanges.length + ' 處合併區域拆解完畢，並恢復了表格的純淨色彩。');
}
