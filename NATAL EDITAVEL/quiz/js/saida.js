/* saida.js: oferta única quando a pessoa tenta sair (botão voltar ou mouse saindo da janela).
   Regras: aparece UMA vez por sessão, nunca em loop, e o segundo "voltar" sai de verdade. */
(function () {
  'use strict';
  var o = null, ativo = false, aberto = false, t0 = Date.now(), PRE = 'rn-saida:';

  function viu() { try { return sessionStorage.getItem(PRE + o.chave) === '1'; } catch (e) { return false; } }
  function marca() { try { sessionStorage.setItem(PRE + o.chave, '1'); } catch (e) {} }
  function val(v) { return typeof v === 'function' ? v() : v; }
  function ev(origem) { try { if (window.recadoMetricas) recadoMetricas.ev('saida_' + o.chave, origem); } catch (e) {} }
  function estado() { return { rnSaida: 1 }; }

  function fechar() {
    var m = document.getElementById('rn-saida'); if (m) m.remove();
    aberto = false;
  }

  function abrir(origem) {
    if (!ativo || aberto || viu()) return false;
    aberto = true; marca(); ev(origem);
    var m = document.createElement('div'); m.id = 'rn-saida';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(12,21,51,.88);display:flex;align-items:center;justify-content:center;padding:24px';
    var c = document.createElement('div');
    c.style.cssText = 'background:#fff;color:#1b2340;border-radius:18px;padding:26px 22px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)';
    var h = document.createElement('h2'); h.style.cssText = 'margin:0 0 10px;font-size:22px;line-height:1.2'; h.textContent = val(o.titulo);
    var p = document.createElement('p'); p.style.cssText = 'margin:0 0 18px;font-size:15px;line-height:1.45'; p.textContent = val(o.texto);
    var b;
    if (o.href) { b = document.createElement('a'); b.href = val(o.href); } else { b = document.createElement('button'); b.type = 'button'; }
    b.className = 'btn'; b.style.cssText = 'display:block;width:100%;box-sizing:border-box;text-align:center'; b.textContent = o.botao;
    b.addEventListener('click', function () { ev('clicou'); if (!o.href) fechar(); });
    var n = document.createElement('button'); n.type = 'button';
    n.style.cssText = 'background:none;border:0;margin-top:12px;padding:6px;font:inherit;font-size:13px;opacity:.6;text-decoration:underline;cursor:pointer;color:inherit';
    n.textContent = o.recusar || 'Agora não';
    n.addEventListener('click', fechar);
    c.appendChild(h); c.appendChild(p); c.appendChild(b); c.appendChild(n); m.appendChild(c);
    m.addEventListener('click', function (e) { if (e.target === m) fechar(); });
    document.body.appendChild(m);
    return true;
  }

  window.RN_SAIDA = {
    init: function (opts) {
      o = opts; ativo = true;
      // 1) botão voltar. O Chrome (Android) ignora entradas de histórico criadas sem toque do usuário,
      //    então a entrada só é criada no primeiro toque/clique/tecla. Antes disso, "voltar" sai normalmente.
      var armado = false;
      function armar() {
        if (armado) return; armado = true;
        ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) { removeEventListener(n, armar, true); });
        try { if (!(history.state && history.state.rnSaida)) history.pushState(estado(), '', location.href); } catch (e) {}
      }
      ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) { addEventListener(n, armar, true); });
      addEventListener('popstate', function (e) {
        if (e.state && e.state.rnSaida) return;                       // só reage quando cai na entrada original
        if (!abrir('voltar')) { fechar(); history.back(); }           // já viu a oferta (ou desativado): sai de verdade
      });
      // 2) desktop: mouse saindo pelo topo da janela
      if (o.exitIntent && window.matchMedia && matchMedia('(pointer:fine)').matches) {
        document.addEventListener('mouseout', function (e) {
          if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > (o.minMs || 8000)) abrir('mouse');
        });
      }
    },
    desativar: function () { ativo = false; if (o) marca(); }          // ex.: ao ir pro checkout
  };
})();
