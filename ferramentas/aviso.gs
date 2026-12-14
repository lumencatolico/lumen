// Lumen: avisos por e-mail. Usa o Gmail de quem publica este script (o moderador).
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
      var nome = u.displayName || u.email;
      MailApp.sendEmail({ to: DONO, subject: 'Lumen: ' + nome + ' pediu acesso', htmlBody:
        '<p><b>' + h(nome) + '</b> (' + h(u.email) + ')' + (q.pais ? ', de ' + h(q.pais) + ',' : '') + ' pediu acesso à Biblioteca e à Confissão do Lumen.</p>' +
        botao(APP + '#aprovar=' + encodeURIComponent(u.email), 'Aprovar') +
        '<p style="color:#777">Ou abra o Lumen: Você, Painel do moderador.</p>' });
      MailApp.sendEmail({ to: u.email, subject: es ? 'Lumen: recibimos tu solicitud' : 'Lumen: recebemos seu pedido', htmlBody: es
        ? '<p>Hola, ' + h(primeiro(nome)) + '.</p><p>Recibimos tu solicitud de acceso a la Biblioteca y la Confesión del Lumen. La respuesta llega en menos de 24 horas.</p>'
        : '<p>Olá, ' + h(primeiro(nome)) + '.</p><p>Recebemos seu pedido de acesso à Biblioteca e à Confissão do Lumen. A resposta chega em até 24 horas.</p>' });
      return saida({ ok: true });
    }
    if (u.email !== DONO) return saida({ ok: false, erro: 'dono' });
    if (q.acao === 'liberado') {
      var para = String(q.email || '').toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(para)) return saida({ ok: false, erro: 'email' });
      var n = primeiro(q.nome || '');
      MailApp.sendEmail({ to: para, subject: es ? 'Lumen: tu acceso está liberado' : 'Lumen: seu acesso foi liberado', htmlBody: (es
        ? '<p>Hola' + (n ? ', ' + h(n) : '') + '.</p><p>Tu acceso a la Biblioteca y la Confesión del Lumen fue aprobado.</p>'
        : '<p>Olá' + (n ? ', ' + h(n) : '') + '.</p><p>Seu acesso à Biblioteca e à Confissão do Lumen foi aprovado. Já está tudo aberto para você.</p>') +
        botao(APP, es ? 'Abrir el Lumen' : 'Abrir o Lumen') });
      return saida({ ok: true });
    }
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
