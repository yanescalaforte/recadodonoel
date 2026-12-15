// Pixel Meta "Recado Noel" (2382988582554799). PageView em toda página; os outros eventos são disparados pelas páginas.
(function () {
  var ID = '2382988582554799';
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', ID);
  fbq('track', 'PageView');

  // Pixel TikTok "Recado Noel" (DBTQOP3C77U2GJI1D8QG), conta de anúncios 7708939984316940309 — só do Recado
  !function (w, d, t) {
    w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'], ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }; for (var i = 0; i < ttq.methods.length; i++)ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++)ttq.setAndDefer(e, ttq.methods[n]); return e }, ttq.load = function (e, n) { var r = 'https://analytics.tiktok.com/i18n/pixel/events.js', o = n && n.partner; ttq._i = ttq._i || {}, ttq._i[e] = [], ttq._i[e]._u = r, ttq._t = ttq._t || {}, ttq._t[e] = +new Date, ttq._o = ttq._o || {}, ttq._o[e] = n || {}; n = document.createElement('script'); n.type = 'text/javascript', n.async = !0, n.src = r + '?sdkid=' + e + '&lib=' + t; e = document.getElementsByTagName('script')[0]; e.parentNode.insertBefore(n, e) };
    ttq.load('DBTQOP3C77U2GJI1D8QG');
    ttq.page();
  }(window, document, 'ttq');
  // nomes de evento do Meta → TikTok (o quiz terminado leva ao checkout)
  var TT = { ViewContent: 'ViewContent', CompleteRegistration: 'CompleteRegistration', InitiateCheckout: 'InitiateCheckout', Purchase: 'CompletePayment' };

  window.recadoPixel = {
    evento: function (nome, dados, eventId) {
      try { fbq('track', nome, dados || {}, eventId ? { eventID: eventId } : undefined); } catch (e) {}
      try {
        if (TT[nome] && window.ttq) {
          var d = dados || {};
          ttq.track(TT[nome], { contents: [{ content_id: '214488281', content_type: 'product', content_name: 'Recado Mágico do Papai Noel' }], value: d.value || 29.90, currency: d.currency || 'BRL' }, eventId ? { event_id: eventId } : undefined);
          if (nome === 'CompleteRegistration') ttq.track('InitiateCheckout', { value: 29.90, currency: 'BRL' });
        }
      } catch (e) {}
    },
    cookie: function (nome) {
      var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    }
  };
})();
