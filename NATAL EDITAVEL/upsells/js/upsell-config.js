/* ============ CONFIGURE AQUI ============
   FILA: upsell1 -> (recusou) downsell1 -> upsell2 -> (recusou) downsell2 -> upsell3 -> ... -> upsell5 -> downsell5 -> obrigado
   O downsell so aparece para quem recusou o upsell do mesmo numero.
   comprar: link do botao "Sim" (checkout/upsell da Cakto daquele produto)
   recusar: pagina para onde vai quem clica em "Nao, obrigado"
   valor:   preco usado no evento do pixel (precisa bater com o preco da pagina)
   produto: nome que aparece nas metricas
======================================== */
window.UPSELL = {
  upsell1: { produto: 'Historia de dormir', comprar: 'https://pay.cakto.com.br/32ychh2_1462109', recusar: 'downsell1.html', valor: 9.90 },
  downsell1: { produto: 'Historia classica sem nome', comprar: 'https://pay.cakto.com.br/b7tshtn_1462222', recusar: 'upsell2.html', valor: 4.90 },
  upsell2: { produto: '24 bilhetes', comprar: 'https://pay.cakto.com.br/zude2nf_1462146', recusar: 'downsell2.html', valor: 12.90 },
  downsell2: { produto: '12 bilhetes', comprar: 'https://pay.cakto.com.br/8amzmcb_1462242', recusar: 'upsell3.html', valor: 6.90 },
  upsell3: { produto: 'Kit de atividades', comprar: 'https://pay.cakto.com.br/wxt54rx', recusar: 'downsell3.html', valor: 9.90 },
  downsell3: { produto: 'Mini kit', comprar: 'https://pay.cakto.com.br/pjhjnq6_1462304', recusar: 'upsell4.html', valor: 4.90 },
  upsell4: { produto: 'Etiquetas', comprar: 'https://pay.cakto.com.br/34j4dbd_1462193', recusar: 'downsell4.html', valor: 7.90 },
  downsell4: { produto: 'Etiquetas basicas', comprar: 'https://pay.cakto.com.br/k7exzjf_1462317', recusar: 'upsell5.html', valor: 4.90 },
  upsell5: { produto: 'Guia da magia', comprar: 'https://pay.cakto.com.br/tobp94d_1462211', recusar: 'downsell5.html', valor: 7.90 },
  downsell5: { produto: 'Guia resumido', comprar: 'https://pay.cakto.com.br/va8mhg5_1462327', recusar: 'obrigado.html', valor: 4.90 }
};
