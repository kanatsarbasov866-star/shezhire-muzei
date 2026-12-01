/**
 * «Шежіре» музейі сайтының пікірлерін Google Sheets кестесіне сақтау.
 * 1) Жаңа Google Sheets ашыңыз → Кеңейтімдер → Apps Script.
 * 2) Осы кодты қойып, сақтаңыз.
 * 3) Орналастыру → Жаңа орналастыру → Веб-қолданба;
 *    «Кім ретінде орындау»: Мен; «Кімде рұқсат бар»: Барлығы.
 * 4) Берілген сілтемені data.js ішіндегі feedbackUrl: "" орнына қойыңыз.
 * Кестедегі «Жарияланады» бағанына ИӘ деп жазылған пікірлер ғана сайтта көрінеді.
 */
function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['Күні', 'Аты-жөні', 'Кім', 'Баға', 'Пікір', 'Жарияланады']);
  return sh;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const clean = (v, n) => String(v || '').slice(0, n);
  sheet_().appendRow(["'" + clean(d.date, 20), clean(d.name, 60), clean(d.role, 20), Number(d.rating) || 0, clean(d.text, 800), '']);
  return ContentService.createTextOutput('ok');
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1)
    .filter(r => String(r[5]).trim().toUpperCase() === 'ИӘ')
    .map(r => ({ date: String(r[0]), name: r[1], role: r[2], rating: r[3], text: r[4] }));
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
