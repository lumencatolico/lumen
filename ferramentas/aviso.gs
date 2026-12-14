// Lumen: avisos por e-mail. Usa o Gmail de quem publica este script (o moderador).
// Só o moderador recebe e-mails, e eles mostram apenas o @nome de usuário de quem pediu acesso.
var DONO = 'SEU_EMAIL';
var APP = 'ENDERECO_DO_APP';
var CHAVE = 'CHAVE_FIREBASE';

function doGet() { return saida({ ok: true, lumen: true }); }

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    var u = quem(q.token);
    if (!u) return saida({ ok: false, erro: 'login' });
    var es = q.lang === 'es';
    if (q.acao === 'pedido') {
      if (!uma('p:' + u.email, 21600) || !cota()) return saida({ ok: true, repetido: true });
      var nome = u.displayName || '';
      var arroba = q.user ? '@' + String(q.user).replace(/[^a-z0-9._]/g, '') : 'Uma pessoa sem nome de usuário';
      MailApp.sendEmail({ to: DONO, subject: 'Lumen: ' + arroba + ' pediu acesso', htmlBody:
        '<p><b>' + h(arroba) + '</b> pediu acesso à Biblioteca e à Confissão do Lumen.</p>' +
        botao(APP + '#aprovar=u:' + encodeURIComponent(u.localId), 'Aprovar') +
        '<p style="color:#777">Ou abra o Lumen: Você, Painel do moderador.</p>' });
      return saida({ ok: true });
    }
    if (u.email !== DONO) return saida({ ok: false, erro: 'dono' });
    // A pessoa aprovada é avisada dentro do app. Nenhum e-mail é enviado a ela: o endereço dela não passa pelo seu Gmail.
    if (q.acao === 'teste') {
      MailApp.sendEmail({ to: DONO, subject: 'Lumen: teste dos avisos', htmlBody: '<p>Os avisos por e-mail do Lumen estão funcionando.</p>' });
      return saida({ ok: true });
    }
    return saida({ ok: false, erro: 'acao' });
  } catch (err) { return saida({ ok: false, erro: String(err) }); }
}

// Confere com o Firebase quem está pedindo (o token do login Google).
function quem(t) {
  if (!t) return null;
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + CHAVE,
    { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: t }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  var u = (JSON.parse(r.getContentText()).users || [])[0];
  if (!u || !u.email || !u.emailVerified) return null;
  u.email = u.email.toLowerCase();
  return u;
}
function uma(k, s) { var c = CacheService.getScriptCache(); if (c.get(k)) return false; c.put(k, '1', s); return true; }
function cota() { var p = PropertiesService.getScriptProperties(), k = 'd' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMdd'), n = Number(p.getProperty(k) || 0); if (n >= 30) return false; p.setProperty(k, String(n + 1)); return true; }
function primeiro(s) { return String(s).split(' ')[0]; }
function h(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function botao(url, t) { return '<p><a href="' + url + '" style="display:inline-block;background:#7a1224;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">' + t + '</a></p>'; }
function saida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
