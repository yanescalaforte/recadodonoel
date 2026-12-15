(function(){try{var K='recado-noel:utm',q=new URLSearchParams(location.search),g=new URLSearchParams();['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','src','sck','xcod','fbclid','ttclid','gclid'].forEach(function(k){if(q.get(k))g.set(k,q.get(k));});if(q.get('utm_source')||q.get('utm_campaign')||q.get('src')){localStorage.setItem(K,g.toString());}else if(g.toString()){var o=new URLSearchParams(localStorage.getItem(K)||'');['fbclid','ttclid','gclid'].forEach(function(k){if(g.get(k))o.set(k,g.get(k));});if(o.toString())localStorage.setItem(K,o.toString());}}catch(e){}})();
(function () {
  'use strict';

  var CHAVE = 'recado-noel:quiz';
  var PLANILHA_URL = 'COLE_AQUI_A_URL_DO_APPS_SCRIPT';
  var d = carregar();
  var i = 0;
  // 03/12 (Lucas): "outra criança" (botão da página do vídeo, ?outra=<token do vídeo>): quiz limpo pra nova criança,
  // contato de quem comprou já preenchido, preço R$ 19,90 e checkout próprio (o servidor confere o token)
  var OUTRA = (new URLSearchParams(location.search).get('outra') || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 40);
  if (OUTRA) {
    var jaLimpo = ''; try { jaLimpo = sessionStorage.getItem('rn-outra') || ''; } catch (e) {}
    if (jaLimpo !== OUTRA) {
      var fica = { responsavel: d.responsavel, email: d.email, whatsapp: d.whatsapp };
      try { localStorage.removeItem(CHAVE); } catch (e) {}
      d = carregar(); Object.assign(d, fica); salvar();
      try { sessionStorage.setItem('rn-outra', OUTRA); } catch (e) {}
    }
    fetch('/api/outra?t=' + OUTRA).then(function (r) { return r.json(); }).then(function (j) {
      if (j.ok) { ['responsavel', 'email', 'whatsapp'].forEach(function (k) { if (!d[k]) d[k] = j[k]; }); salvar(); }
    }).catch(function () {});
  }

  var BOAS = [
    { t: 'ajudou a arrumar os brinquedos' },
    { t: 'ajudou muito a família em casa' },
    { t: 'se esforçou muito na escola', se: function () { return d.idade >= 4; } },
    { t: 'aprendeu a escrever o próprio nome', se: function () { return d.idade >= 4 && d.idade <= 7; } },
    { t: 'aprendeu a ler', se: function () { return d.idade >= 5; } },
    { t: 'comeu direitinho, até as verduras' },
    { t: 'escovou os dentes todos os dias' },
    { t: 'foi dormir na hora certinha' },
    { t: function () { return 'foi muito ' + g('carinhoso', 'carinhosa') + ' com ' + irmaos(); }, se: function () { return d.irmao.tem; } },
    { t: function () { return 'dividiu os brinquedos com ' + irmaos(); }, se: function () { return d.irmao.tem; } },
    { t: function () { return 'cuidou muito bem ' + (d.pet.tipo === 'gato' ? 'do gatinho' : d.pet.tipo === 'cachorro' ? 'do cachorrinho' : 'do bichinho') + ' ' + d.pet.nome; }, se: function () { return d.pet.tem; } },
    { t: function () { return 'foi muito ' + g('corajoso', 'corajosa') + ' no médico'; } },
    { t: 'fez amizade com alguém novo' },
    { t: 'deu tchau pra chupeta', se: function () { return d.idade <= 4; } },
    { t: 'foi gentil com todo mundo' }
  ];
  var REMETENTES = ['Mamãe', 'Papai', 'Mamãe e Papai', 'Vovó', 'Vovô', 'Vovó e Vovô', 'Bisa', 'Dinda', 'Dindo',
    'Titia', 'Titio', 'Irmão', 'Irmã', 'A família toda'];
  var ORGULHOS = [
    { t: 'Aprendeu a ler', se: function () { return d.idade >= 4; } },
    { t: 'Escreve o próprio nome', se: function () { return d.idade >= 3 && d.idade <= 8; } },
    { t: 'Aprendeu a andar de bicicleta', se: function () { return d.idade >= 3; } },
    { t: 'Aprendeu a nadar', se: function () { return d.idade >= 3; } },
    { t: 'Deu tchau pra chupeta', se: function () { return d.idade <= 6; } },
    { t: 'Largou a fralda', se: function () { return d.idade <= 5; } },
    { t: 'Dormiu no próprio quarto' },
    { t: 'Foi muito bem na escola', se: function () { return d.idade >= 3; } },
    { t: 'A professora elogiou', se: function () { return d.idade >= 3; } },
    { t: 'Guardou os brinquedos' },
    { t: 'Ajudou em casa' },
    { t: 'Dividiu os brinquedos' },
    { t: 'Comeu frutas e verduras' },
    { t: 'Cuidou do irmãozinho ou irmãzinha', se: function () { return d.irmao.tem; } },
    { t: 'Teve coragem no médico' },
    { t: 'Falou obrigado e por favor' },
    { t: 'Fez novos amigos' },
    { t: 'Deu carinho aos avós' }
  ];
  var ORGULHOS_MAIS = [
    { t: 'Pediu desculpa quando errou' },
    { t: 'Ficou sem medo do escuro' },
    { t: 'Ajudou um amiguinho' },
    { t: 'Esperou a sua vez com paciência' },
    { t: 'Aprendeu a amarrar o tênis', se: function () { return d.idade >= 4; } },
    { t: 'Aprendeu a contar', se: function () { return d.idade <= 7; } }
  ];
  var orgulhoMais = false;
  var MAX_ORGULHO = 4;
  function orgulhoVisiveis() {
    return ORGULHOS.concat(orgulhoMais ? ORGULHOS_MAIS : []).filter(function (b) { return !b.se || b.se(); }).map(function (b) { return b.t; });
  }
  function orgulhoTodos() {
    return ORGULHOS.concat(ORGULHOS_MAIS).filter(function (b) { return !b.se || b.se(); }).map(function (b) { return b.t; });
  }
  function orgulhoLista() {
    var l = d.orgulho.slice();
    if (d.orgulhoOutraOn && d.orgulhoOutra) l.push(d.orgulhoOutra);
    return l;
  }
  var HOBBIES = ['jogar bola', 'desenhar', 'dançar', 'brincar de boneca', 'andar de bicicleta', 'montar bloquinhos',
    'brincar na piscina', 'cantar', 'ouvir historinhas', 'brincar com os amigos'];
  var TRAVESSURAS = ['deixa os brinquedos espalhados pela casa', 'demora pra ir dormir', 'enrola na hora do banho',
    'faz careta pra verdura', 'não quer largar o celular'];

  var MAX_IRMAOS = 3, MIN_BOAS = 2, MAX_BOAS = 4;

  function g(m, f) { return d.genero === 'menina' ? f : m; }
  function art(tipo) { return tipo === 'irma' ? 'a' : 'o'; }
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]; }
  function irmaos() { return lista(d.irmao.lista.map(function (x) { return art(x.tipo) + ' ' + x.nome; })); }
  function txt(b) { return typeof b.t === 'function' ? b.t() : b.t; }
  function nome() { return d.nome || 'a criança'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function limpo(s, max) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, max); }
  function cap(s) { return s.replace(/(^|\s)(\p{L})/gu, function (_, a, b) { return a + b.toUpperCase(); }); }

  function carregar() {
    var base = { nome: '', pronuncia: '', genero: '', idade: 0, cidade: '',
      irmao: { tem: null, lista: [{ nome: '', tipo: 'irmao' }] }, pet: { tem: null, nome: '', tipo: 'cachorro' },
      boas: [], remetente: '', remetenteOutro: '', recado: '', vozUrl: '', vozNome: '', vozSlug: '', vozTentou: '', fora: false, orgulho: [], orgulhoOutraOn: false, orgulhoOutra: '', hobby: '', hobbyOutro: '', travessura: '', travessuraOutra: '', responsavel: '', email: '', whatsapp: '' };
    try {
      var s = JSON.parse(localStorage.getItem(CHAVE));
      if (s) {
        if (s.irmao && !s.irmao.lista) s.irmao = { tem: s.irmao.tem, lista: [{ nome: s.irmao.nome || '', tipo: s.irmao.tipo || 'irmao' }] };
        return Object.assign(base, s);
      }
    } catch (e) {}
    return base;
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} }

  var $ = function (s) { return document.querySelector(s); };
  var palco = $('#etapa'), botao = $('#seguir'), voltar = $('#voltar'), barra = $('#barra');

  // ---------- etapas ----------
  var ETAPAS = [
    { // 1. nome
      html: function () {
        return '<img class="ilustra" src="img/envelope.webp" alt="">' +
          '<h2>Pra quem é o recado do Papai Noel?</h2><p class="dica">Escreva o nome como a criança é chamada em casa.</p>' +
          campo('nome', 'Nome da criança', d.nome, 'Ex.: Miguel', 'text', 20) +
          campo('pronuncia', 'Como se fala? <small>(só se for um nome diferente)</small>', d.pronuncia, 'Ex.: Kauã = "Ka-u-ã"', 'text', 30);
      },
      ok: function () {
        d.nome = cap(limpo($('#nome').value, 20)); d.pronuncia = limpo($('#pronuncia').value, 30);
        if (!/^[\p{L}' -]{2,20}$/u.test(d.nome)) return erro('#nome', 'Escreva só o nome, com letras.');
        if (!nomeTemVoz() && d.vozTentou !== normN(d.nome)) { aprenderNome(d.nome); return false; }
        return true;
      }
    },
    { // 2. gênero
      html: function () {
        return '<h2>' + esc(nome()) + ' é…</h2><p class="dica">Pro Papai Noel falar certinho.</p>' +
          '<div class="opcoes duas">' + op('genero', 'menino', '👦 Menino', 'grande') + op('genero', 'menina', '👧 Menina', 'grande') + '</div>';
      },
      ok: function () { return !!d.genero || aviso('Escolha uma opção.'); },
      auto: true
    },
    { // 3. idade
      html: function () {
        var s = '<h2>Quantos anos ' + esc(nome()) + ' tem?</h2><p class="dica">O vídeo é pensado pra crianças de 2 a 9 anos.</p><div class="opcoes duas">';
        for (var k = 2; k <= 12; k++) s += op('idade', k, k === 12 ? '12 ou mais' : k + ' anos', 'grande');
        return s + '</div>';
      },
      ok: function () { return d.idade > 0 || aviso('Escolha a idade.'); },
      auto: true
    },
    { // 4. cidade
      html: function () {
        return '<img class="ilustra" src="img/globo.webp" alt="">' +
          '<h2>Em que cidade ' + esc(nome()) + ' mora?</h2><p class="dica">O Papai Noel vai encontrar no globo mágico.</p>' +
          campo('cidade', 'Cidade', d.cidade, 'Ex.: Ribeirão Preto', 'text', 30);
      },
      ok: function () {
        d.cidade = cap(limpo($('#cidade').value, 30));
        if (!/^[\p{L}' .-]{2,30}$/u.test(d.cidade)) return erro('#cidade', 'Escreva o nome da cidade.');
        return true;
      }
    },
    { // 4b. quem está mandando o recado
      html: function () {
        var s = '<h2>Quem está mandando este recado pra ' + esc(nome()) + '?</h2><div class="opcoes">';
        REMETENTES.forEach(function (r) { s += op('remetente', r, r); });
        s += op('remetente', 'outro', '✏️ Outro (digitar o nome)', 'adicionar') + '</div>';
        if (d.remetente === 'outro') {
          s += '<div style="margin-top:16px">' + campo('remetenteoutro', 'Quem está mandando?', d.remetenteOutro, 'Ex.: Tio Carlos', 'text', 25) + '</div>';
        }
        return s;
      },
      ok: function () {
        if (!d.remetente) return aviso('Escolha uma opção.');
        if (d.remetente === 'outro') {
          d.remetenteOutro = cap(limpo($('#remetenteoutro').value, 25));
          if (!/^[\p{L}' -]{2,25}$/u.test(d.remetenteOutro)) return erro('#remetenteoutro', 'Escreva o nome, só com letras.');
        }
        return true;
      },
      auto: function () { return d.remetente !== 'outro'; },
      redesenha: true
    },
    { // 5. irmãos (até 3)
      html: function () {
        var s = '<h2>' + esc(nome()) + ' tem irmão ou irmã?</h2><p class="dica">Se tiver, o Papai Noel pode falar deles. Até ' + MAX_IRMAOS + '.</p>' +
          '<div class="opcoes duas">' + op('irmao.tem', false, 'Não') + op('irmao.tem', true, 'Sim') + '</div>';
        if (d.irmao.tem) {
          d.irmao.lista.forEach(function (x, k) {
            s += '<div class="irmao-bloco"><div class="opcoes duas">' + op('irmao.lista.' + k + '.tipo', 'irmao', 'Irmão') + op('irmao.lista.' + k + '.tipo', 'irma', 'Irmã') + '</div>' +
              campo('irmaonome' + k, 'Nome' + (d.irmao.lista.length > 1 ? ' <button class="remover" data-acao="rmirmao" data-i="' + k + '">remover</button>' : ''), x.nome, 'Ex.: Bia', 'text', 20) + '</div>';
          });
          if (d.irmao.lista.length < MAX_IRMAOS) s += '<button class="op adicionar" data-acao="addirmao">+ Adicionar outro irmão ou irmã</button>';
        }
        return s;
      },
      ok: function () {
        if (d.irmao.tem === null) return aviso('Escolha uma opção.');
        if (d.irmao.tem) {
          guardaCampos();
          for (var k = 0; k < d.irmao.lista.length; k++) {
            d.irmao.lista[k].nome = cap(limpo(d.irmao.lista[k].nome, 20));
            if (!/^[\p{L}' -]{2,20}$/u.test(d.irmao.lista[k].nome)) return erro('#irmaonome' + k, 'Escreva o nome.');
          }
        }
        return true;
      },
      // escolha única sem nada pra digitar avança sozinha; com "Sim" aparecem os campos e precisa do Continuar
      auto: function () { return d.irmao.tem === false; },
      redesenha: true
    },
    { // 6. pet
      html: function () {
        var s = '<h2>Tem bichinho de estimação?</h2><p class="dica">Os duendes adoram saber dos bichinhos.</p>' +
          '<div class="opcoes duas">' + op('pet.tem', false, 'Não') + op('pet.tem', true, 'Sim') + '</div>';
        if (d.pet.tem) {
          s += '<div style="margin-top:16px"><div class="opcoes duas">' + op('pet.tipo', 'cachorro', '🐶 Cachorro') + op('pet.tipo', 'gato', '🐱 Gato') + '</div></div>' +
            '<div style="margin-top:10px"><div class="opcoes">' + op('pet.tipo', 'outro', 'Outro bichinho') + '</div></div>' +
            '<div style="margin-top:16px">' + campo('petnome', 'Nome do bichinho', d.pet.nome, 'Ex.: Thor', 'text', 20) + '</div>';
        }
        return s;
      },
      ok: function () {
        if (d.pet.tem === null) return aviso('Escolha uma opção.');
        if (d.pet.tem) {
          d.pet.nome = cap(limpo($('#petnome').value, 20));
          if (!/^[\p{L}' -]{2,20}$/u.test(d.pet.nome)) return erro('#petnome', 'Escreva o nome do bichinho.');
        }
        return true;
      },
      auto: function () { return d.pet.tem === false; },
      redesenha: true
    },
    { // 7. boas ações
      html: function () {
        var visiveis = BOAS.filter(function (b) { return !b.se || b.se(); }).map(txt);
        d.boas = d.boas.filter(function (t) { return visiveis.indexOf(t) >= 0; });
        var s = '<img class="ilustra" src="img/escrevendo.webp" alt="">' +
          '<h2>O que ' + esc(nome()) + ' fez de bom esse ano?</h2><p class="dica">Escolha de <b>' + MIN_BOAS + ' a ' + MAX_BOAS + '</b>. O Papai Noel vai contar no vídeo.</p><div class="opcoes">';
        visiveis.forEach(function (t) {
          s += '<button class="op' + (d.boas.indexOf(t) >= 0 ? ' on' : '') + '" data-boa="' + esc(t) + '">' + esc(cap1(t)) + '</button>';
        });
        return s + '</div>';
      },
      ok: function () { return (d.boas.length >= MIN_BOAS && d.boas.length <= MAX_BOAS) || aviso('Escolha de ' + MIN_BOAS + ' a ' + MAX_BOAS + ' opções.'); }
    },
    { // 7b. do que mais se orgulhou
      id: 'orgulho',
      html: function () {
        var todos = orgulhoTodos();
        d.orgulho = d.orgulho.filter(function (t) { return todos.indexOf(t) >= 0; });
        // se algo escolhido está nas opções extras, elas já abrem
        if (d.orgulho.some(function (t) { return ORGULHOS.every(function (b) { return b.t !== t; }); })) orgulhoMais = true;
        var s = '<h2>Do que você mais se orgulhou em ' + esc(nome()) + ' este ano?</h2><p class="dica">Escolha até ' + MAX_ORGULHO + '</p><div class="opcoes">';
        orgulhoVisiveis().forEach(function (t) {
          s += '<button class="op' + (d.orgulho.indexOf(t) >= 0 ? ' on' : '') + '" data-org="' + esc(t) + '">' + esc(t) + '</button>';
        });
        s += '</div>';
        if (!orgulhoMais) s += '<button type="button" data-orgacao="mais" style="display:block;margin:14px auto 4px;background:none;border:0;padding:6px;font:inherit;font-size:13px;color:inherit;opacity:.7;text-decoration:underline;cursor:pointer">Ver mais opções</button>';
        s += '<button class="op adicionar' + (d.orgulhoOutraOn ? ' on' : '') + '" data-orgacao="outra">✏️ Outra coisa, escreva do seu jeito</button>';
        if (d.orgulhoOutraOn) s += '<div style="margin-top:16px">' + campo('orgulhooutra', 'Do que você se orgulhou?', d.orgulhoOutra, 'Ex.: Aprendeu a assobiar', 'text', 40) + '</div>';
        return s;
      },
      ok: function () {
        guardaCampos();
        if (d.orgulhoOutraOn) {
          d.orgulhoOutra = cap1(limpo(d.orgulhoOutra, 40));
          if (!/^[\p{L}' ,.-]{4,40}$/u.test(d.orgulhoOutra)) return erro('#orgulhooutra', 'Escreva com palavras, sem números ou símbolos.');
        }
        return orgulhoLista().length >= 1 || aviso('Escolha pelo menos uma opção.');
      }
    },
    { // 8. hobby
      html: function () {
        var s = '<h2>E do que ' + esc(nome()) + ' mais gosta?</h2><p class="dica">Escolha 1.</p><div class="opcoes duas">';
        HOBBIES.forEach(function (h) { s += op('hobby', h, cap1(h)); });
        s += op('hobby', 'outro', 'Outro') + '</div>';
        if (d.hobby === 'outro') {
          s += '<div style="margin-top:16px">' + campo('hobbyoutro', 'Complete a frase: "' + esc(nome()) + ' adora…"', d.hobbyOutro, 'Ex.: brincar de massinha', 'text', 30) + '</div>';
        }
        return s;
      },
      ok: function () {
        if (!d.hobby) return aviso('Escolha uma opção.');
        if (d.hobby === 'outro') {
          d.hobbyOutro = limpo($('#hobbyoutro').value, 30).toLowerCase();
          if (!/^[\p{L}' ,-]{3,30}$/u.test(d.hobbyOutro)) return erro('#hobbyoutro', 'Escreva com palavras, sem números ou símbolos.');
        }
        return true;
      },
      auto: function () { return d.hobby !== 'outro'; },
      redesenha: true
    },
    { // 9. travessura
      html: function () {
        var s = '<img class="ilustra" src="img/rindo.webp" alt="">' +
          '<h2>E uma travessurinha?</h2><p class="dica">O Papai Noel pergunta, de brincadeira: "isso é verdade?". Opcional.</p><div class="opcoes">';
        TRAVESSURAS.forEach(function (t) { s += op('travessura', t, cap1(t)); });
        s += op('travessura', 'outra', 'Outra travessura') + op('travessura', 'nenhuma', 'Prefiro sem travessura') + '</div>';
        if (d.travessura === 'outra') {
          s += '<div style="margin-top:16px">' + campo('travessuraoutra', 'Complete a frase do Papai Noel: "Às vezes, você…"', d.travessuraOutra, 'Ex.: esconde o controle da TV', 'text', 35) + '</div>';
        }
        return s;
      },
      ok: function () {
        if (!d.travessura) return aviso('Escolha uma opção.');
        if (d.travessura === 'outra') {
          d.travessuraOutra = limpo($('#travessuraoutra').value, 35).toLowerCase().replace(/^(às vezes,?\s*)?(você|voce|ele|ela)\s+/, '');
          if (!/^[\p{L}' ,-]{4,35}$/u.test(d.travessuraOutra)) return erro('#travessuraoutra', 'Escreva com palavras, sem números ou símbolos.');
        }
        return true;
      },
      auto: function () { return d.travessura !== 'outra'; },
      redesenha: true
    },
    { // 9b. recado dos pais na cartinha (opcional)
      html: function () {
        return '<h2>Quer deixar um recado seu na cartinha de ' + esc(nome()) + '?</h2>' +
          '<p class="dica">Opcional. Ele aparece escrito na carta que o Papai Noel mostra no vídeo.</p>' +
          '<div class="campo"><textarea id="recado" rows="5" maxlength="200" placeholder="Ex.: Estamos muito orgulhosos de você!">' + esc(d.recado) + '</textarea>' +
          '<div style="text-align:right;font-size:12px;opacity:.7;margin-top:6px"><span id="recado-n">' + d.recado.length + '</span>/200</div>' +
          '<div class="erro" data-erro="recado"></div></div>';
      },
      ok: function () { d.recado = limpo($('#recado').value, 200); return true; },
      textoBotao: function () { return d.recado && d.recado.trim() ? 'Continuar' : 'Pular'; }
    },
    { // 10. contato
      html: function () {
        return '<h2>Pra onde o Papai Noel manda o vídeo?</h2><p class="dica">O vídeo chega nesse e-mail no mesmo dia, normalmente em minutos.</p>' +
          campo('responsavel', 'Seu nome completo <small>(de quem vai receber o vídeo)</small>', d.responsavel, 'Ex.: Ana Paula Souza', 'text', 40) +
          campo('email', 'Seu e-mail', d.email, 'voce@email.com', 'email', 80) +
          campo('whatsapp', 'WhatsApp <small>(opcional, pra avisar quando chegar)</small>', d.whatsapp, '(11) 91234-5678', 'tel', 20);
      },
      ok: function () {
        d.responsavel = cap(limpo($('#responsavel').value, 40));
        d.email = limpo($('#email').value, 80).toLowerCase(); d.whatsapp = limpo($('#whatsapp').value, 20);
        // mesma regra do checkout da Cartpanda: nome + sobrenome (pode ser 1 letra), só letras, espaço e hífen
        if (!/^[\p{L} -]{2,40}$/u.test(d.responsavel) || d.responsavel.split(/\s+/).filter(function (p) { return /\p{L}/u.test(p); }).length < 2)
          return erro('#responsavel', 'Digite seu nome completo, sem números ou caracteres especiais.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return erro('#email', 'Confira o e-mail.');
        // 19/11 (Lucas, caso "@2018gmail.com"): e-mail com cara de digitado errado → sugere a correção, sem travar
        var sug = sugestaoEmail(d.email);
        if (sug && d.email !== emailConfirmado) return sugerirEmail(sug);
        if (d.whatsapp && d.whatsapp.replace(/\D/g, '').length < 10) return erro('#whatsapp', 'Confira o número com DDD.');
        return true;
      }
    },
    { // 11. oferta: a hora mais importante (emoção → valor → preço → segurança)
      html: function () {
        var n = esc(nome()), ele = g('ele', 'ela'), dele = g('dele', 'dela');
        // prévia da fala montada com as respostas (até 2 boas ações + o que mais gosta)
        var fala = n + '! Os duendes me contaram que esse ano você ' + esc(lista(d.boas.slice(0, 2))) +
          (d.boas.length > 2 ? '… ' : '. ') + 'E que você adora ' + esc(hobby()) + '!';
        var kid = esc(nome()), pro = g('pro', 'pra');
        estiloRecebe();
        var recebe = [
          ['🎅', 'O vídeo completo, feito só ' + pro + ' ' + kid + '.', 'O Papai Noel fala direto com ' + ele + ', pelo nome, contando tudo de bom que fez esse ano.', 'images/previa-capa.jpg'],
          ['📲', 'No celular, no WhatsApp ou na TV.', 'Liga na sala pra assistir todo mundo junto, e manda pros avós.'],
          ['📜', 'O Certificado de Ajudante Oficial.', 'Com o nome ' + dele + ', pra imprimir e pendurar na parede.'],
          ['✉️', 'A carta do Papai Noel.', 'Com o nome ' + dele + ', pra imprimir e guardar junto com o certificado.'],
          ['⭐', 'Uma estrela no céu de Natal.', 'Uma estrela que é só ' + dele + '.'],
          ['🎄', 'A missão de Ajudante Oficial.', 'Uma missão especial pra noite do dia 24.']
        ];
        var certificado = '<figure class="rn-cert"><div class="rn-papel"><span class="rn-topo">🎄 🎅 🎄</span>' +
          '<p class="rn-titulo">Certificado de Ajudante Oficial 2026</p><p>O Papai Noel certifica que</p>' +
          '<p class="rn-nome">' + kid + '</p><p>fez coisas muito boas neste Natal:</p>' +
          '<ul>' + d.boas.map(function (x) { return '<li>' + esc(cap1(x)) + '</li>'; }).join('') + '</ul>' +
          '<p class="rn-ass"><span>Papai Noel</span><span class="rn-lacre">★</span><span>Os Duendes</span></p></div>' +
          '<figcaption>Modelo ilustrativo do certificado ' + g('do', 'da') + ' ' + kid + '.</figcaption></figure>';
        return '<div class="oferta-final">' +
          '<p class="selo-polo">✉️ Cartinha recebida no Polo Norte</p>' +
          '<h2>O Papai Noel já está lendo a cartinha ' + g('do', 'da') + ' <span>' + n + ' ✨</span></h2>' +
          '<div class="fala"><p class="fala-intro">Imagina a carinha ' + dele + ' quando o Papai Noel disser:</p>' +
          '<blockquote>“' + fala + '”</blockquote><p class="fala-ass">— Papai Noel 🎅</p></div>' +
          '<div class="recebe rn-recebe"><h3>' + kid + ' recebe:</h3><ul>' +
          recebe.map(function (r) {
            return '<li><span class="rn-icone">' + r[0] + (r[3] ? '<img src="' + r[3] + '" alt="" onerror="this.remove()">' : '') +
              '<i>✓</i></span><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span></li>';
          }).join('') + '</ul>' + certificado + '</div>' +
          '<div class="preco-box"><p class="preco-ancora">Menos que um brinquedo que vai pro fundo do armário em janeiro.</p>' +
          '<div class="preco">' + (OUTRA ? 'R$ 19,90' : 'R$ 19,90') + '</div><p class="preco-sub">Pagamento único, no Pix ou no cartão</p></div>' +
          '<div class="seguro"><div><span>🛡️</span><span><b>Palavra de Papai Noel:</b> se não emocionar, devolvemos 100% em até 7 dias.</span></div>' +
          '<div><span>📩</span><span>Chega no seu e-mail <b>hoje</b>, normalmente em minutos.</span></div></div>' +
          '<details class="conferir"><summary>Conferir o que você contou</summary><div class="resumo">' +
          '<div>👤 <b>' + n + '</b>, ' + d.idade + ' anos, de ' + esc(d.cidade) + '</div>' +
          '<div>⭐ ' + esc(lista(d.boas)) + '</div>' +
          (d.irmao.tem ? '<div>👫 ' + esc(lista(d.irmao.lista.map(function (x) { return x.nome; }))) + '</div>' : '') +
          (orgulhoLista().length ? '<div>🏅 Orgulho: ' + esc(orgulhoLista().join(', ')) + '</div>' : '') +
          (d.recado ? '<div>💬 Seu recado: ' + esc(d.recado) + '</div>' : '') +
          '<div>💌 Quem manda: ' + esc(remetente()) + '</div>' +
          '<div>🎈 Adora ' + esc(hobby()) + '</div>' +
          (d.travessura !== 'nenhuma' ? '<div>🤭 Às vezes ' + esc(trav()) + '</div>' : '') +
          '<div>📧 ' + esc(d.responsavel) + ' · <b style="font-size:1.08em">' + esc(d.email) + '</b></div>' +
          '<p class="conferir-nota">Algo errado? Use a seta ‹ lá em cima pra voltar e corrigir.</p></div></details>' +
          '<p class="privacidade">Usamos esses dados só pra gravar o vídeo. Nada é compartilhado.</p>' +
          '</div>';
      },
      ok: enviar,
      textoBotao: function () { return 'Quero o recado ' + g('do', 'da') + ' ' + nome() + ' 🎅'; }
    }
  ];

  // ---- sugestão de e-mail (não bloqueia: "Você quis dizer…?" com Sim / Não, está certo) ----
  var PROVEDORES = ['gmail.com', 'hotmail.com', 'hotmail.com.br', 'outlook.com', 'outlook.com.br', 'live.com', 'yahoo.com',
    'yahoo.com.br', 'icloud.com', 'bol.com.br', 'uol.com.br', 'terra.com.br', 'msn.com', 'me.com', 'globo.com', 'ig.com.br',
    'ymail.com', 'rocketmail.com', 'live.com.br', 'hotmail.es', 'outlook.es', 'globomail.com', 'zipmail.com.br', 'oi.com.br',
    'r7.com', 'proton.me', 'protonmail.com', 'aol.com', 'mail.com', 'gmx.com'];
  var GRANDES = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com.br', 'yahoo.com', 'icloud.com', 'live.com'];
  var TROCAS = { 'gmail.com.br': 'gmail.com', 'gmail.br': 'gmail.com', 'hotmail.br': 'hotmail.com', 'icloud.com.br': 'icloud.com' };
  var emailConfirmado = '';
  function distancia(a, b) {
    var m = [], x, y;
    for (x = 0; x <= a.length; x++) m[x] = [x];
    for (y = 0; y <= b.length; y++) m[0][y] = y;
    for (x = 1; x <= a.length; x++) for (y = 1; y <= b.length; y++)
      m[x][y] = Math.min(m[x - 1][y] + 1, m[x][y - 1] + 1, m[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function sugestaoEmail(e) {
    var p = e.split('@'); if (p.length !== 2) return '';
    var user = p[0], dom = p[1];
    if (PROVEDORES.indexOf(dom) >= 0) return '';
    if (TROCAS[dom]) return user + '@' + TROCAS[dom];
    // letras/números grudados antes do provedor: "fulano@2018gmail.com" → "fulano2018@gmail.com"
    for (var k = 0; k < GRANDES.length; k++) {
      var g2 = GRANDES[k];
      if (dom.length > g2.length && dom.slice(-g2.length) === g2 && dom.charAt(dom.length - g2.length - 1) !== '.')
        return user + dom.slice(0, -g2.length) + '@' + g2;
    }
    // erro de digitação perto de um provedor conhecido (gmai.com, hotmal.com, gmail.co…)
    var melhor = '', menor = 9;
    PROVEDORES.forEach(function (pv) { var dd = distancia(dom, pv); if (dd < menor) { menor = dd; melhor = pv; } });
    return melhor && menor <= (melhor.length >= 9 ? 2 : 1) ? user + '@' + melhor : '';
  }
  function sugerirEmail(sug) {
    var caixa = document.querySelector('[data-erro="email"]');
    caixa.innerHTML = 'Você quis dizer <b>' + esc(sug) + '</b>? ' +
      '<button type="button" class="sug-sim">Sim, corrigir</button> <button type="button" class="sug-nao">Não, está certo</button>';
    if (window.recadoMetricas) recadoMetricas.ev('quiz_email_sugestao', '1');
    caixa.querySelector('.sug-sim').onclick = function () {
      $('#email').value = sug; emailConfirmado = sug; caixa.textContent = '';
      if (window.recadoMetricas) recadoMetricas.ev('quiz_email_sugestao', 'aceitou');
      botao.click();
    };
    caixa.querySelector('.sug-nao').onclick = function () {
      emailConfirmado = $('#email').value.trim().toLowerCase(); caixa.textContent = '';
      if (window.recadoMetricas) recadoMetricas.ev('quiz_email_sugestao', 'manteve');
      botao.click();
    };
    return false;
  }

  // visual da lista "o que a criança recebe" (cores herdadas do style.css)
  function estiloRecebe() {
    if (document.getElementById('rn-recebe-css')) return;
    var st = document.createElement('style'); st.id = 'rn-recebe-css';
    st.textContent = [
      '.recebe.rn-recebe{text-align:left}',
      '.recebe.rn-recebe h3{text-align:center;background:rgba(255,255,255,.08);border-bottom:2px solid #f2c96b;border-radius:10px;padding:10px;margin:0 0 6px;overflow-wrap:anywhere}',
      '.recebe.rn-recebe ul{list-style:none;margin:0;padding:0}',
      '.recebe.rn-recebe ul li{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px dashed rgba(255,255,255,.16)}',
      '.recebe.rn-recebe li>span:last-child{flex:1;min-width:0}',
      '.recebe.rn-recebe li b{display:block}',
      '.recebe.rn-recebe li small{display:block;font-size:13px;line-height:1.45;opacity:.85;margin-top:2px}',
      '.recebe.rn-recebe li .rn-icone{position:relative;flex:0 0 52px;height:52px;display:flex;align-items:center;justify-content:center;font-size:26px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(242,201,107,.45);padding:0}',
      '.rn-icone img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:11px}',
      '.rn-icone i{position:absolute;top:-6px;right:-6px;width:18px;height:18px;border-radius:50%;background:#2f8f5b;color:#fff;font:700 11px/18px sans-serif;text-align:center}',
      '.rn-cert{margin:16px 0 0;text-align:center}',
      '.rn-papel{background:#fbf0d4;color:#4a2b12;border:6px solid #1b2755;outline:2px solid #f2c96b;outline-offset:-10px;border-radius:12px;padding:18px 16px}',
      '.rn-papel p{margin:4px 0;font-size:12px}',
      '.rn-papel .rn-topo{font-size:22px}',
      '.rn-papel .rn-titulo{font-family:Fraunces,serif;font-weight:700;font-size:15px;color:#1b2755}',
      '.rn-papel .rn-nome{font-family:"Great Vibes",cursive;font-size:40px;line-height:1.2;color:#1b2755;overflow-wrap:anywhere}',
      '.recebe.rn-recebe .rn-papel ul{margin:8px 0}',
      '.recebe.rn-recebe .rn-papel ul li{display:block;padding:2px 0;border:0;font-size:12px;color:inherit}',
      '.rn-papel .rn-ass{display:flex;justify-content:space-between;align-items:center;font-family:"Great Vibes",cursive;font-size:18px;margin-top:10px}',
      '.rn-lacre{width:32px;height:32px;border-radius:50%;background:#a8232b;color:#f2c96b;font:16px/32px sans-serif}',
      '.rn-cert figcaption{font-size:12px;opacity:.7;margin-top:10px}'
    ].join('');
    document.head.appendChild(st);
  }

  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function semAcento(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var IDADE_EXT = ['', 'um aninho', 'dois anos', 'três anos', 'quatro anos', 'cinco anos', 'seis anos', 'sete anos', 'oito anos', 'nove anos', 'dez anos', 'onze anos', 'doze anos'];
  var ORGULHO_FALA = {
    'Aprendeu a ler': 'aprendeu a ler', 'Escreve o próprio nome': 'já escreve o seu próprio nome', 'Aprendeu a andar de bicicleta': 'aprendeu a andar de bicicleta',
    'Aprendeu a nadar': 'aprendeu a nadar', 'Deu tchau pra chupeta': 'deu tchau pra chupeta', 'Largou a fralda': 'largou a fralda',
    'Dormiu no próprio quarto': 'dormiu no seu próprio quarto', 'Foi muito bem na escola': 'foi muito bem na escola', 'A professora elogiou': 'ganhou elogio na escola',
    'Guardou os brinquedos': 'guardou os brinquedos', 'Ajudou em casa': 'ajudou muito em casa', 'Dividiu os brinquedos': 'dividiu os seus brinquedos',
    'Comeu frutas e verduras': 'comeu frutas e verduras', 'Cuidou do irmãozinho ou irmãzinha': 'cuidou com carinho de quem é menor que você',
    'Teve coragem no médico': 'teve coragem no médico', 'Falou obrigado e por favor': 'falou por favor e obrigado', 'Fez novos amigos': 'fez novos amigos',
    'Deu carinho aos avós': 'encheu os avós de carinho', 'Pediu desculpa quando errou': 'pediu desculpa quando errou', 'Ficou sem medo do escuro': 'ficou sem medo do escuro',
    'Ajudou um amiguinho': 'ajudou um amiguinho', 'Esperou a sua vez com paciência': 'esperou a sua vez com paciência',
    'Aprendeu a amarrar o tênis': 'aprendeu a amarrar o cadarço', 'Aprendeu a contar': 'aprendeu a contar'
  };
  var REMET_FALA = { 'Mamãe': 'a mamãe', 'Papai': 'o papai', 'Mamãe e Papai': 'a mamãe e o papai', 'Vovó': 'a vovó', 'Vovô': 'o vovô', 'Vovó e Vovô': 'a vovó e o vovô',
    'Bisa': 'a bisa', 'Dinda': 'a dinda', 'Dindo': 'o dindo', 'Titia': 'a titia', 'Titio': 'o titio', 'Irmão': 'o seu irmão', 'Irmã': 'a sua irmã', 'A família toda': 'a família toda' };
  function previaFalas() {
    var out = [], nm = nome();
    var r = d.remetente === 'outro' ? d.remetenteOutro : REMET_FALA[d.remetente];
    if (r) {
      var plural = /^(a mamãe e o papai|a vovó e o vovô)$/.test(r);
      out.push('Olá, ' + nm + '! ' + (plural ? 'Foram ' + r + ' que me escreveram' : 'Foi ' + r + ' que me escreveu') + ', contando tudo sobre você.');
    } else out.push('Olá, ' + nm + '! Chegou uma cartinha muito especial aqui no Polo Norte.');
    if (d.idade) out.push('Você já está com ' + IDADE_EXT[Math.min(d.idade, 12)] + '!');
    d.orgulho.filter(function (t) { return ORGULHO_FALA[t]; }).slice(0, 2).forEach(function (t) { out.push('Você ' + ORGULHO_FALA[t] + '!'); });
    if (d.hobby) out.push('E eu sei que você adora ' + hobby() + '!');
    if (d.travessura && d.travessura !== 'nenhuma') out.push('Mas um duende cochichou que, às vezes, você ' + trav() + '… Será?');
    if (d.recado) out.push('E um recado da família: “' + d.recado + '”');
    return out;
  }
  // ---------- prévia personalizada (mesma API da página "Alô do Papai Noel") ----------
  var PV = { chave: '', sem: false, url: '', dados: '' };
  var pvAudio = null, pvBarra = null;
  function normN(t) { return semAcento(t).toLowerCase().trim(); }
  function listaDados() { var D = window.DADOS || {}; return { nomes: D.nomes || [], remetentes: D.remetentes || [], orgulhos: D.orgulhos || [] }; }
  function nomeEntrada() { var n = normN(d.nome), r = null; listaDados().nomes.forEach(function (o) { if (normN(o.n) === n) r = o; }); return r; }
  function nomeTemVoz() { return !!nomeEntrada() || !!(d.vozUrl && normN(d.vozNome) === normN(d.nome)); }
  function api(metodo, url, corpo) {
    return fetch(url, { method: metodo, headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo ? JSON.stringify(corpo) : void 0 })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._http = r.status; return j; }); });
  }
  function idxEtapa(id) { for (var k = 0; k < ETAPAS.length; k++) if (ETAPAS[k].id === id) return k; return -1; }
  function dadosPrevia() {
    var L = listaDados(), rem = '', org = '';
    L.remetentes.forEach(function (x) { if (x.t === d.remetente) rem = x.id; });
    d.orgulho.forEach(function (t) { if (!org) L.orgulhos.forEach(function (x) { if (x.t === t) org = x.id; }); });
    return { nome: d.nome, remetente: rem, idade: d.idade, orgulho: org, genero: d.genero };
  }
  function pedirPrevia() {
    var p = dadosPrevia(), s = JSON.stringify(p);
    if (!p.nome || s === PV.dados) return;
    PV = { chave: '', sem: false, url: '', dados: s };
    if (!p.remetente) { PV.sem = true; return; } // "Outro" digitado: a API só conhece os remetentes da lista
    api('POST', '/api/previa', p).then(function (j) {
      if (PV.dados !== s) return;
      if (j.chave) { PV.chave = j.chave; if (j.pronto) PV.url = j.url; } else PV.sem = true;
    }).catch(function () { if (PV.dados === s) PV.sem = true; });
  }
  // nome fora da lista: o Papai Noel "aprende" o nome (gera a voz) antes de seguir
  function aprenderNome(v, tent) {
    tent = tent || 0;
    botao.disabled = true; botao.textContent = 'O Papai Noel está aprendendo o nome ' + v + '… ✨';
    var fim = function () { botao.disabled = false; botao.textContent = textoBotao(ETAPAS[i]); };
    var fora = function () { d.vozTentou = normN(v); d.fora = true; salvar(); fim(); avancar(); };
    fetch('/api/voz-nome', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: v }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        if (x.s === 202 && tent < 20) { setTimeout(function () { aprenderNome(v, tent + 1); }, 2500); return; }
        if (x.s === 200 && x.j.url) {
          d.vozUrl = x.j.url; d.vozNome = v; d.vozSlug = x.j.url.indexOf('/api/voz/') === 0 ? x.j.slug : ''; d.vozTentou = normN(v); d.fora = false; salvar();
          if (window.recadoMetricas) recadoMetricas.ev('quiz_voz', 'gerada');
          fim(); avancar(); return;
        }
        if (x.s === 400 && !x.j.saida) { fim(); erro('#nome', 'Confira o nome: só letras, até 20.'); return; }
        if (window.recadoMetricas) recadoMetricas.ev('quiz_voz', 'fora');
        fora();
      }).catch(fora);
  }
  function pararPrevia() {
    clearInterval(pvBarra); pvBarra = null;
    if (pvAudio) { pvAudio.pause(); pvAudio = null; }
    var v = $('#previa-video'); if (v) { v.onended = null; v.pause(); }
  }
  function abrirPrevia() {
    var card = $('#previa-card'), v = $('#previa-video'), bt = $('#previa-play'), txt = $('#previa-play-txt'), rev = $('#previa-rever'), sem = $('#previa-sem'), prog = $('#previa-prog');
    if (!card) return;
    var meu = idxEtapa('previa'), nm = nome();
    pedirPrevia();
    if (window.recadoMetricas) recadoMetricas.uma('quiz_previa', 'aberta');
    if (v) { v.muted = true; var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); }

    function antigo() { // sem vídeo personalizado: clipe geral + a voz do nome (ou aviso de que o nome é gravado depois)
      clearInterval(pvBarra); card.classList.remove('gravando', 'visto', 'tocando'); rev.hidden = true;
      if (v) { v.poster = 'images/previa-capa.jpg'; v.muted = true; v.loop = true; v.controls = false; if (v.getAttribute('src') !== 'media/papai-noel.mp4') v.src = 'media/papai-noel.mp4'; var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      var ent = nomeEntrada(), url = ent ? '/media/nomes/' + ent.a + '.mp3' : (d.vozUrl && normN(d.vozNome) === normN(d.nome) ? d.vozUrl : '');
      if (url) {
        sem.hidden = true; bt.hidden = false; bt.disabled = false; txt.textContent = 'Ouvir ele falando ' + nm;
        pvAudio = new Audio(url);
        pvAudio.addEventListener('ended', function () { card.classList.remove('tocando'); });
        bt.onclick = function () { pvAudio.currentTime = 0; var p = pvAudio.play(); if (p && p.catch) p.catch(function () {}); card.classList.add('tocando'); if (window.recadoMetricas) recadoMetricas.uma('quiz_previa', 'voz'); };
      } else {
        bt.hidden = true; sem.hidden = false;
        sem.textContent = 'O Papai Noel ainda vai gravar o nome ' + nm + ', do jeitinho que você escreveu. O vídeo e todo o material chegam em até 24 horas no seu WhatsApp (com o link pra baixar) e no e-mail. Na próxima tela você lê tudo o que ele vai falar.';
      }
    }
    function tocar(url) {
      clearInterval(pvBarra); prog.style.width = '100%';
      setTimeout(function () { card.classList.remove('gravando'); }, 450);
      card.classList.remove('visto');
      v.poster = 'images/previa-capa.jpg'; v.src = url; v.muted = false; v.loop = false; v.preload = 'auto';
      txt.textContent = 'Ver a prévia de ' + nm; bt.hidden = false; bt.disabled = false; rev.hidden = true;
      var assistir = function () {
        rev.hidden = true; card.classList.add('tocando'); v.controls = true; v.currentTime = 0;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        if (window.recadoMetricas) recadoMetricas.uma('quiz_previa', 'assistiu');
      };
      bt.onclick = assistir; rev.onclick = assistir;
      v.onended = function () {
        card.classList.remove('tocando'); v.controls = false; card.classList.add('visto');
        txt.textContent = 'Quero o vídeo completo'; bt.onclick = function () { botao.click(); }; rev.hidden = false;
        if (window.recadoMetricas) recadoMetricas.uma('quiz_previa', 'fim');
      };
    }
    if (!PV.sem && nomeTemVoz()) {
      var t0 = Date.now();
      bt.hidden = false; bt.disabled = true; bt.onclick = null; sem.hidden = true; txt.textContent = 'Gravando a prévia…';
      card.classList.add('gravando'); prog.style.width = '4%';
      clearInterval(pvBarra);
      pvBarra = setInterval(function () { var s = (Date.now() - t0) / 1e3; prog.style.width = Math.min(95, 4 + 91 * (1 - Math.exp(-s / 14))) + '%'; }, 500);
      var olhar = function () {
        if (i !== meu) return;
        if (PV.url) return tocar(PV.url);
        if (PV.sem || Date.now() - t0 > 45e3) return antigo();
        if (!PV.chave) return setTimeout(olhar, 1500);
        api('GET', '/api/previa/' + PV.chave).then(function (j) {
          if (j.pronto) { PV.url = j.url; tocar(j.url); } else setTimeout(olhar, 2e3);
        }).catch(function () { setTimeout(olhar, 3e3); });
      };
      olhar();
    } else antigo();
  }
  function remetente() { return d.remetente === 'outro' ? d.remetenteOutro : d.remetente; }
  function hobby() { return d.hobby === 'outro' ? d.hobbyOutro : d.hobby; }
  function trav() { return d.travessura === 'outra' ? d.travessuraOutra : d.travessura; }
  function campo(id, rotulo, valor, ph, tipo, max) {
    return '<div class="campo"><label for="' + id + '">' + rotulo + '</label>' +
      '<input id="' + id + '" type="' + tipo + '" value="' + esc(valor || '') + '" placeholder="' + esc(ph) + '" maxlength="' + max + '"' +
      (tipo === 'email' ? ' inputmode="email" autocomplete="email"' : tipo === 'tel' ? ' inputmode="tel" autocomplete="tel"' : ' autocomplete="off"') +
      '><div class="erro" data-erro="' + id + '"></div></div>';
  }
  function op(chave, valor, rotulo, extra) {
    var atual = chave.split('.').reduce(function (o, k) { return o[k]; }, d);
    return '<button class="op ' + (extra || '') + (atual === valor ? ' on' : '') + '" data-k="' + chave + '" data-v=\'' + JSON.stringify(valor) + '\'>' + esc(rotulo) + '</button>';
  }
  function erro(sel, msg) {
    var e = document.querySelector('[data-erro="' + sel.slice(1) + '"]'); if (e) e.textContent = msg; $(sel).focus();
    // métricas: qual campo barrou a pessoa (sem gravar o que ela digitou)
    if (window.recadoMetricas) recadoMetricas.ev('quiz_erro', (i + 1) + ':' + sel.slice(1));
    return false;
  }
  function textoBotao(e) { return (typeof e.textoBotao === 'function' ? e.textoBotao() : e.textoBotao) || 'Continuar'; }
  function aviso(msg) { botao.textContent = msg; setTimeout(function () { botao.textContent = textoBotao(ETAPAS[i]); }, 1400); return false; }

  function mostrar() {
    var e = ETAPAS[i];
    palco.className = 'etapa'; void palco.offsetWidth; palco.className = 'etapa';
    palco.innerHTML = e.html();
    barra.style.width = Math.round((i + 1) / ETAPAS.length * 100) + '%';
    voltar.hidden = i === 0;
    botao.textContent = textoBotao(e);
    botao.disabled = false;
    var inp = palco.querySelector('input'); if (inp && !inp.value) setTimeout(function () { inp.focus(); }, 150);
    scrollTo(0, 0);
    if (e.aoMostrar) e.aoMostrar();
    // métricas próprias: até onde cada pessoa chega no quiz (1ª vez em cada etapa)
    if (window.recadoMetricas) recadoMetricas.uma('quiz_etapa', (i + 1) + '/' + ETAPAS.length);
  }

  palco.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.acao) {
      ev.preventDefault();
      guardaCampos();
      if (b.dataset.acao === 'addirmao' && d.irmao.lista.length < MAX_IRMAOS) d.irmao.lista.push({ nome: '', tipo: 'irmao' });
      if (b.dataset.acao === 'rmirmao') d.irmao.lista.splice(+b.dataset.i, 1);
      salvar(); palco.innerHTML = ETAPAS[i].html();
      var vazio = palco.querySelector('input[id^="irmaonome"]:placeholder-shown'); if (vazio) vazio.focus();
      return;
    }
    if (b.dataset.boa) {
      var t = b.dataset.boa, k = d.boas.indexOf(t);
      if (k >= 0) d.boas.splice(k, 1);
      else if (d.boas.length >= MAX_BOAS) { aviso('Máximo de ' + MAX_BOAS + '. Desmarque uma pra trocar.'); return; }
      else d.boas.push(t);
      palco.querySelectorAll('[data-boa]').forEach(function (x) { x.classList.toggle('on', d.boas.indexOf(x.dataset.boa) >= 0); });
      salvar(); return;
    }
    if (b.dataset.org) {
      var to = b.dataset.org, ko = d.orgulho.indexOf(to);
      if (ko >= 0) d.orgulho.splice(ko, 1);
      else if (orgulhoLista().length >= MAX_ORGULHO) { aviso('Máximo de ' + MAX_ORGULHO + '. Desmarque uma pra trocar.'); return; }
      else d.orgulho.push(to);
      palco.querySelectorAll('[data-org]').forEach(function (x) { x.classList.toggle('on', d.orgulho.indexOf(x.dataset.org) >= 0); });
      salvar(); return;
    }
    if (b.dataset.orgacao) {
      ev.preventDefault();
      guardaCampos();
      if (b.dataset.orgacao === 'mais') orgulhoMais = true;
      else if (d.orgulhoOutraOn) d.orgulhoOutraOn = false;
      else if (orgulhoLista().length >= MAX_ORGULHO) { aviso('Máximo de ' + MAX_ORGULHO + '. Desmarque uma pra trocar.'); return; }
      else d.orgulhoOutraOn = true;
      salvar(); palco.innerHTML = ETAPAS[i].html();
      var novo = palco.querySelector('#orgulhooutra'); if (novo && b.dataset.orgacao === 'outra') novo.focus();
      return;
    }
    if (b.dataset.k) {
      var partes = b.dataset.k.split('.'), alvo = d;
      for (var p = 0; p < partes.length - 1; p++) alvo = alvo[partes[p]];
      alvo[partes[partes.length - 1]] = JSON.parse(b.dataset.v);
      salvar();
      var e = ETAPAS[i];
      var auto = typeof e.auto === 'function' ? e.auto() : e.auto;
      if (e.redesenha) {
        guardaCampos(); palco.innerHTML = e.html();
        if (auto) setTimeout(avancar, 220);
        else { var campoNovo = palco.querySelector('input:placeholder-shown'); if (campoNovo) campoNovo.focus(); }
        return;
      }
      palco.querySelectorAll('[data-k="' + b.dataset.k + '"]').forEach(function (x) { x.classList.toggle('on', x === b); });
      if (auto) setTimeout(avancar, 220);
    }
  });
  palco.addEventListener('input', function (ev) {
    if (ev.target.id !== 'recado') return;
    d.recado = ev.target.value;
    var n = $('#recado-n'); if (n) n.textContent = ev.target.value.length;
    botao.textContent = textoBotao(ETAPAS[i]);
  });
  palco.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.tagName !== 'TEXTAREA') { ev.preventDefault(); avancar(); } });

  function guardaCampos() {
    d.irmao.lista.forEach(function (x, k) { var n = $('#irmaonome' + k); if (n) x.nome = n.value; });
    var p = $('#petnome'); if (p) d.pet.nome = p.value;
    var rc = $('#recado'); if (rc) d.recado = rc.value;
    var oo = $('#orgulhooutra'); if (oo) d.orgulhoOutra = oo.value;
    var rm = $('#remetenteoutro'); if (rm) d.remetenteOutro = rm.value;
    var h = $('#hobbyoutro'); if (h) d.hobbyOutro = h.value;
    var tv = $('#travessuraoutra'); if (tv) d.travessuraOutra = tv.value;
  }

  function avancar() {
    if (botao.disabled) return;
    palco.querySelectorAll('.erro').forEach(function (e) { e.textContent = ''; });
    var r = ETAPAS[i].ok();
    if (r === true) { salvar(); if (i < ETAPAS.length - 1) { i++; mostrar(); } }
  }
  botao.addEventListener('click', avancar);
  voltar.addEventListener('click', function () { if (i > 0) { i--; mostrar(); } });

  // ---------- envio ----------
  function falas() {
    var n = d.pronuncia || d.nome, a = g('o', 'a');
    // irmãos citados de novo viram "com ele/ela/eles/elas" (não repete os nomes)
    var boas = d.boas.slice();
    if (d.irmao.tem) {
      var irm = 'com ' + irmaos(), lst = d.irmao.lista;
      var pron = lst.length > 1 ? (lst.every(function (x) { return x.tipo === 'irma'; }) ? 'com elas' : 'com eles') : (lst[0].tipo === 'irma' ? 'com ela' : 'com ele');
      var visto = false;
      boas = boas.map(function (b) {
        if (b.indexOf(irm) < 0) return b;
        if (visto) return b.replace(irm, pron);
        visto = true; return b;
      });
    }
    var de = /^rio (de janeiro\b|grande$)/i.test(d.cidade) ? 'do' : 'de'; // 01/12: só Rio de Janeiro e Rio Grande levam "do" (Rio das Ostras, Rio Negro, Rio Pardo: "de")
    var c2 = n + ', ' + d.idade + ' anos, lá ' + de + ' ' + d.cidade + '. Os duendes anotaram que ' + a + ' ' + n + ' ' + boas[0] + '.' +
      boas.slice(1).map(function (b) { return ' E ' + b + '.'; }).join('') + ' E adora ' + hobby() + '!';
    return {
      c1: '…' + n + '! É você mesmo? Que alegria!',
      c2: c2,
      c3: d.travessura === 'nenhuma' ? '' : 'Hum… aqui também diz que, às vezes, você ' + trav() + '… Isso é verdade?',
      c4: 'A Estrela ' + g('do', 'da') + ' ' + n + '!',
      c5: 'Feliz Natal, ' + n + '! E um abraço pra quem me contou tudo: ' + d.responsavel.split(' ')[0] + '!'
    };
  }

  
function enviar() {
  if (window.recadoMetricas) recadoMetricas.ev('quiz_enviar');

  botao.disabled = true;
  botao.textContent = 'Abrindo o pagamento seguro…';

  var px = window.recadoPixel;
  var eventId = 'quiz_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  if (px) {
    px.evento('CompleteRegistration', {
      content_name: 'Quiz Recado Noel',
      value: OUTRA ? 19.90 : 19.90,
      currency: 'BRL'
    }, eventId);
  }

  if (window.recadoMetricas) {
    recadoMetricas.ev('quiz_fim');
    recadoMetricas.ev('checkout');
    recadoMetricas.enviar();
  }

  // guarda o nome de ESTE lead pras páginas de upsell (só no clique de pagar, com data de validade)
  try {
    var nomeLead = String(d.nome || '').slice(0, 20);
    localStorage.setItem('recado-noel:comprou', JSON.stringify({ nome: nomeLead, t: Date.now() }));
    var partes = location.hostname.split('.');
    [2, 3].some(function (n) {
      var dom = '.' + partes.slice(-n).join('.');
      document.cookie = 'rn_nome=' + encodeURIComponent(nomeLead) + ';path=/;max-age=259200;SameSite=Lax;domain=' + dom;
      return document.cookie.indexOf('rn_nome=') > -1;
    });
  } catch (e) {}

  var checkout = 'https://pay.cakto.com.br/37cgrjs_1445237';

  var parametros = new URLSearchParams();

  if (d.email) parametros.set('email', d.email);
  if (d.responsavel) parametros.set('first_name', d.responsavel);
  if (d.whatsapp) parametros.set('phone', d.whatsapp.replace(/\D/g, ''));

  // repassa as UTMs para a Cakto (guardadas na entrada + as da URL atual)
  try { new URLSearchParams(localStorage.getItem('recado-noel:utm') || '').forEach(function (v, k) { parametros.set(k, v); }); } catch (e) {}
  new URLSearchParams(location.search).forEach(function (v, k) { if (k !== 'outra') parametros.set(k, v); });

  var destino = checkout + '?' + parametros.toString();

  // salva as respostas na planilha antes de abrir o pagamento
  try { sessionStorage.setItem('rn-checkout', JSON.stringify({ t: Date.now(), url: destino })); } catch (e) {}
  if (window.RN_SAIDA) RN_SAIDA.desativar();
  var foi = false;
  function ir() { if (!foi) { foi = true; location.href = destino; } }
  var dados = { responsavel: d.responsavel, email: d.email, whatsapp: d.whatsapp, crianca: d.nome,
    idade: d.idade, cidade: d.cidade, remetente: remetente(), orgulho: orgulhoLista(), recado: d.recado, previa: PV.chave, fora: !!d.fora, voz_gerada: (d.vozSlug && normN(d.vozNome) === normN(d.nome)) ? d.vozSlug : '', falas: falas() };
  if (PLANILHA_URL.indexOf('https://') !== 0) { ir(); return false; }
  fetch(PLANILHA_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify(dados) }).then(ir, ir);
  setTimeout(ir, 2500);

  return false;
}


  // ---------- saída no meio do quiz + retorno do checkout ----------
  if (window.RN_SAIDA) RN_SAIDA.init({
    chave: 'quiz', exitIntent: true, minMs: 15000,
    titulo: function () { return d.nome ? 'Falta pouco para o recado de ' + d.nome + '!' : 'Falta pouco para o recado!'; },
    texto: function () { return 'Você já fez ' + Math.round(i / ETAPAS.length * 100) + '% do recado. Termine em menos de 2 minutos e ouça o Papai Noel falar o nome antes de pagar.'; },
    botao: 'Continuar o recado', recusar: 'Sair mesmo assim'
  });

  function voltouDoCheckout() {
    var s; try { s = JSON.parse(sessionStorage.getItem('rn-checkout') || 'null'); } catch (e) {}
    if (!s || Date.now() - s.t < 3000 || document.getElementById('rn-volta')) return;
    try { sessionStorage.removeItem('rn-checkout'); } catch (e) {}
    botao.disabled = false; botao.textContent = 'Continuar';
    if (window.recadoMetricas) recadoMetricas.ev('voltou_checkout');
    var m = document.createElement('div'); m.id = 'rn-volta';
    m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(12,21,51,.92);display:flex;align-items:center;justify-content:center;padding:24px';
    var c = document.createElement('div');
    c.style.cssText = 'background:#fff;color:#1b2340;border-radius:18px;padding:26px 22px;max-width:380px;width:100%;text-align:center';
    c.innerHTML = '<h2 style="margin:0 0 10px;font-size:22px"></h2><p style="margin:0 0 18px;font-size:15px">Falta só o pagamento para o Papai Noel gravar o vídeo. Garantia de 7 dias.</p>' +
      '<button class="btn" id="rn-retomar" style="width:100%">Finalizar pagamento</button>' +
      '<button id="rn-fechar" style="background:none;border:0;margin-top:12px;padding:6px;font:inherit;font-size:13px;opacity:.6;text-decoration:underline;color:inherit;cursor:pointer">Voltar e revisar</button>';
    c.querySelector('h2').textContent = 'O recado de ' + nome() + ' está pronto 🎅';
    m.appendChild(c); document.body.appendChild(m);
    c.querySelector('#rn-retomar').onclick = function () { location.href = s.url; };
    c.querySelector('#rn-fechar').onclick = function () { m.remove(); };
  }
  addEventListener('pageshow', voltouDoCheckout);

  mostrar();
})();
