// Métricas próprias do funil (vão pro nosso banco, não pro Meta). Sem dado pessoal.
// Uso: recadoMetricas.ev('nome', 'valor'). Envia em lote a cada 8 s e quando a página sai de cena.
(function () {
  // 27/11: página das camisetas (/camisetas/, /camisetas-natal) guarda a UTM à parte, pra não mudar a origem do recado
  var CAMISETA = /^\/camisetas/.test(location.pathname);
  var CHAVE_V = 'rn_visita', CHAVE_U = CAMISETA ? 'rn_utm_camiseta' : 'rn_utm';
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var visita = ler(CHAVE_V);
  if (!visita || !/^[a-z0-9]{8,40}$/i.test(visita)) {
    visita = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^a-z0-9]/gi, '');
    gravar(CHAVE_V, visita);
  }

  // UTM: a da URL vale; sem UTM na URL, usa a da primeira página (o quiz herda da home)
  var q = new URLSearchParams(location.search), utm = {};
  ['utm_source', 'utm_campaign', 'utm_medium', 'utm_content'].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); });
  if (Object.keys(utm).length) gravar(CHAVE_U, JSON.stringify(utm));
  else { try { utm = JSON.parse(ler(CHAVE_U) || '{}'); } catch (e) { utm = {}; } }

  var celular = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
  var pagina = CAMISETA ? 'camiseta' : /^\/quiz/.test(location.pathname) ? 'quiz' : 'home';
  var fila = [];

  function enviar() {
    if (!fila.length) return;
    var corpo = JSON.stringify({ v: visita, p: pagina, u: utm, d: celular ? 'celular' : 'computador', e: fila.splice(0, 80) });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/api/m', new Blob([corpo], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch('/api/m', { method: 'POST', body: corpo, keepalive: true }); } catch (e) {}
  }
  setInterval(enviar, 8000);
  addEventListener('pagehide', enviar);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') enviar(); });

  var vistos = {};
  window.recadoMetricas = {
    visita: visita,
    ev: function (nome, valor) { fila.push([nome, valor === undefined ? null : String(valor)]); if (fila.length >= 40) enviar(); },
    // só uma vez por página (ex.: rolagem 50%)
    uma: function (nome, valor) { var k = nome + ':' + valor; if (vistos[k]) return; vistos[k] = 1; this.ev(nome, valor); },
    enviar: enviar
  };

  window.recadoMetricas.ev(pagina === 'quiz' ? 'quiz_inicio' : 'visita', document.referrer ? new URL(document.referrer).hostname : '');

  // rolagem e tempo de página (só tempo com a aba visível)
  addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h <= 0) return;
    var p = scrollY / h;
    [25, 50, 75, 100].forEach(function (m) { if (p * 100 >= m - 1) window.recadoMetricas.uma('rolagem', m); });
  }, { passive: true });
  var segundos = 0, marcos = [10, 30, 60, 120, 180, 300, 600];
  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    segundos += 5;
    if (marcos.indexOf(segundos) >= 0) window.recadoMetricas.ev('tempo', segundos);
  }, 5000);
})();
