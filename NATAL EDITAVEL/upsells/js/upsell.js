(function () {
  var key = document.body.getAttribute('data-up'), cfg = (window.UPSELL || {})[key] || {};
  var px = window.recadoPixel, M = window.recadoMetricas;

  // nome do lead: 1) ?nome= na URL  2) cookie do domínio  3) registro do clique em pagar (vale 72h)  4) genérico
  function limpa(s) { s = String(s || '').replace(/\s+/g, ' ').trim(); return /^[\p{L}' -]{2,20}$/u.test(s) ? s : ''; }
  var nome = '';
  try { nome = limpa(new URLSearchParams(location.search).get('nome')); } catch (e) {}
  if (!nome) { var m = document.cookie.match(/(?:^|; )rn_nome=([^;]*)/); if (m) try { nome = limpa(decodeURIComponent(m[1])); } catch (e) {} }
  if (!nome) try { var c = JSON.parse(localStorage.getItem('recado-noel:comprou')); if (c && Date.now() - c.t < 72 * 36e5) nome = limpa(c.nome); } catch (e) {}
  nome = nome || 'sua criança';
  document.querySelectorAll('.nome').forEach(function (el) { el.textContent = nome; });

  // dias que faltam pro Natal (real, sem contagem falsa)
  var hoje = new Date(), natal = new Date(hoje.getFullYear(), 11, 24), dias = Math.ceil((natal - hoje) / 864e5);
  var el = document.querySelector('.dias');
  if (el && dias > 0 && dias <= 30) { el.querySelector('b').textContent = dias; el.style.display = 'block'; }

  // leva UTMs adiante
  function comUtm(url) {
    if (!location.search || url.indexOf('http') === 0) return url;
    return url + (url.indexOf('?') > -1 ? '&' : '?') + location.search.slice(1);
  }
  if (cfg.comprar && cfg.comprar.indexOf('COLE_AQUI') === 0) console.warn('[upsell] configure o link em js/upsell-config.js');
  document.querySelectorAll('[data-sim]').forEach(function (a) {
    a.href = cfg.comprar || '#';
    a.addEventListener('click', function () {
      if (px) px.evento('AddToCart', { content_name: key.replace('downsell', 'Downsell ').replace(/^upsell/, 'Upsell ') + ' - ' + (cfg.produto || ''), value: cfg.valor, currency: 'BRL' });
      if (M) { M.ev('upsell_sim', key); M.enviar(); }
    });
  });
  document.querySelectorAll('[data-nao]').forEach(function (a) {
    a.href = comUtm(cfg.recusar || 'obrigado.html');
    a.addEventListener('click', function () { if (M) { M.ev('upsell_nao', key); M.enviar(); } });
  });

  if (px) px.evento('ViewContent', { content_name: key.replace('downsell', 'Downsell ').replace(/^upsell/, 'Upsell ') + ' - ' + (cfg.produto || ''), value: cfg.valor, currency: 'BRL' });

  // barra fixa aparece depois do topo
  var barra = document.getElementById('barra'), hero = document.querySelector('.hero');
  addEventListener('scroll', function () { barra.classList.toggle('on', scrollY > hero.offsetHeight - 80); }, { passive: true });
})();
