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
          ['📜', 'O Certificado da Lista dos Bem-Comportados 2026.', 'Com o nome ' + dele + ', pra imprimir e pendurar na parede.'],
          ['✉️', 'A carta do Papai Noel.', 'Com o nome ' + dele + ', pra imprimir e guardar junto com o certificado.'],
          ['⭐', 'Uma estrela no céu de Natal.', 'Uma estrela que é só ' + dele + '.'],
          ['🎄', 'A missão de Ajudante Oficial.', 'Uma missão especial pra noite do dia 24.']
        ];
        var certificado = '<figure class="rn-cert"><div class="rn-papel"><img src="' + CERT_FUNDO + '" alt="">' +
          '<div class="rn-texto"><p class="rn-selo">ALÔ DO PAPAI NOEL</p><p class="rn-titulo">Lista dos Bem-Comportados 2026</p>' +
          '<p><em>O Papai Noel certifica que</em></p><p class="rn-nome">' + kid + '</p><p><em>está na lista deste Natal. Em 2026:</em></p>' +
          '<ul>' + d.boas.map(function (x) { return '<li>' + esc(cap1(x)) + '</li>'; }).join('') + '</ul>' +
          '<p class="rn-missao">Missão de Ajudante Oficial na noite do dia 24</p>' +
          '<p class="rn-ass"><span>Papai Noel</span><span>Os Duendes</span></p></div></div>' +
          '<figcaption>O certificado ' + g('do', 'da') + ' ' + kid + ' sai com o nome e as respostas que você deu.</figcaption></figure>';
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

  // moldura do certificado (o texto é escrito por cima, com o nome do quiz)
  var CERT_FUNDO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUEBAQEAwUEBAQGBQUGCA0ICAcHCBALDAkNExAUExIQEhIUFx0ZFBYcFhISGiMaHB4fISEhFBkkJyQgJh0gISD/2wBDAQUGBggHCA8ICA8gFRIVICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICD/wAARCAK6A9gDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwC149+MsUSGG2YZYcEc14NqnjjXb26M0N4FXPTFc7czSzuDI5b61GIpJCFRSfpXlOqj9C+p0zYPi/xDj/j+X8qZ/wAJh4gI/wCP1fyrP/s65xnyj+VNGn3Bb/VH8qy9qhfVaaNH/hLvEH/P6Pyph8W+If8An9X8qpHTrn/nk35U06fc/wDPJvyoVVdxfV6ZoDxb4h/5/l/KlPi7xBj/AI/V/Ks3+z7kf8sj+VKNPuD/AMsj+VP2q7h7CmaP/CX6/wD8/q/lR/wl/iD/AJ/V/Ks06dcf88j+VH9nXH/PI/lR7VdwdCmaP/CXa/8A8/q/lTh4u1//AJ/V/Ks4abcn/lkfyoOm3I/5ZH8qXtV3F9XpmmPFuv4/4/V/Kl/4S3X/APn9X8qyfsNyOPKb8qUafdH/AJZN+VP2qLWHpmsPFevn/l9X8qU+Ktfx/wAfy/lWWNOuh/yyb8qcbC6x/qm/Kp9qi1QpmiPFmv8A/P8AL+VA8Xa8P+X1fyrLayuAOYzSR2M7tjYaPaoiVKmjXPi/X+gvB+VKPF3iAfKbsflSWGgzT3EYMZwT6V2E/gYGIS7ccZrCWJiuphamjBt9b8STWzTC6yB/s1JDr3iGRtn2sA/7ta1s409DpxiBD9yKv2ekRzXAbAGa5Z4xIpKmc8dY8ReaY/tg49qpS+IfESSmP7WDj/Zrr7vTI47tlAFYWqQxaejTqAzelKGK5noPlpmFL4s15Gx9sH5U0eLNeYf8fy/lWTcRzTzmRYzz7Uz7BdHBEbV6UZ6amkYU2bI8V+IP+f1fypw8Va+f+X1fyrLSxuSP9UfyqVdPuf8Ank35VEqiN1Rps0P+Eo1//n9H5Uf8JTr/APz+r+VUPsNz/wA8m/KkNjc/88m/KkqqQ/q9M0h4r18D/j9X8qQ+K9fP/L6v5Vm/YbnP+qb8qUafc/8APJvyp+1Rf1enYunxT4gz/wAfq/lUZ8VeIP8An9X8qrHTbr/nk35VGdNuv+eTflTVVGbw9Muf8JZ4g/5/R+VB8W+Icf8AH6Pyqn/Ztz/zxP5Ujafc/wDPFvyp+1RH1emW/wDhLPEP/P6Pyo/4SzxD/wA/o/KqP2C5z/qW/KpBp9yR/qW/Kn7VB9XplseLPEH/AD+r+VOHizxB/wA/q/lVH+zbn/ni35UHTrn/AJ5N+VHtUHsKZf8A+Es1/wD5/V/KnDxV4gP/AC+r+VZy6bdH/lk35VL/AGZdY/1TflR7VD9hTLn/AAlXiD/n9X8qP+Eq8Qf8/q/lVI6bd/8APFvypP7Nu/8Ani35Ue1RSoUzQHivX/8An9X8qX/hK9f/AOf1fyqgNMu/+eLflTv7Lu/+eLflQ6qKWHpsujxVr+f+P1fyqT/hKNfx/wAfq/lWeul3Wf8AUt+VSHTboD/VN+VR7VGv1amWT4o8QH/l9X8qafFHiDH/AB+r+VVhp1zn/VN+VKdNuf8Ani35UvaoPq1IcfFPiHP/AB+j8qP+Eq8Q/wDP6PyqE6dc/wDPFvypv9nXJP8AqW/Kq9qjJ4emTnxX4h/5/V/KlTxZr563q/lVf+yro/8ALFvyqKTS7pT/AKlvyqlPmMnRprY0F8X6/nBvR+VO/wCEu17P/H6v5VkPZXOQPJP5VJFpV7KwVIGbPtR7WK3I9nA1D4p18nIvlx9KlTxL4jcfLdZ+i10vhj4cy6lEJLtTH9a7eDwJpulYZ5EOPWuOpj4LRMXs4HlkOq+LZm+WZ/8Avitq0TxbcYzcMPqleowXei6eoBSEkewpZfFOkqMIsQ+gFefUx05fCT7OBxEWkeKXTJvf/HabNpHipFz9t/8AHa7D/hLLHOAyVai8Q2EgyzJXI8XiUyHCnc8suh4stif37Nj0SsyTWvFEP3pWH1SvaW8SaWPlMcTfgKgddK1fjZEufQV0QzGovjNIwpnijeJfEK8vdgY9RTD4s11hgXqj8K9avvhzY3qF45VH0rzjxD4MudJmYQRF1HcCu+ljoz0udCp0zJ/4SvXhx9tX8qaPFWvFv+P1fyrKksbrndEwPpinLY3OzIjOfpXZ7S+zGqVM1/8AhKdex/x+r+VIfFGv/wDP4PyrMSzuunkt+VWFsbnH+pP5UvaG6oUrFseKNf8A+fwflS/8JVr2P+P1fyqobC5P/LE/lSHTbo/8sW/Kl7QtUKJaHivXv+f0flR/wlWvf8/g/KqX9m3ef9S35VIul3WP9S35UvaFrD0S6vivXv8An8H5VJ/wlWun/l8H5VnnTrkH/Un8qeun3OP9Ufyo9oWsNRLTeKNf/wCfwflTP+Eq18f8vo/Koxp1yf8AlifyqNtMuv8Ani35Ue0KeFokx8V6/wD8/g/KkHivXv8An9H5VVOm3P8Azxb8qYdNuu0LflT9oc8sNRLZ8Wa9/wA/g/Km/wDCWa//AM/g/Kqv9l3Z/wCWLflR/ZF3/wA8W/Kmqhn9XpFweLNeP/L6v5U8eLNe/wCf0flVD+y7sf8ALFvypw0q7Iz5LflR7QccPSLo8V69n/j8X8qlXxVrv/P4v5Vm/wBl3S/8sW/KnCxuR/yyP5UvaGyw9E0G8Va9j/j8X8qZ/wAJVr3/AD+D8qpfYrj/AJ5H8qX7BPj/AFR/Kl7Qbw9EunxXrwHF4PyqFvFmv9r0flVVrK4A/wBUfyqI2NyekJ/KqVQxlQolr/hLNfz/AMfg/Knf8JXr5P8Ax+r+VUv7Ouj/AMsT+VL/AGXd/wDPFvyp+0IVCkacfijXsf8AH6v5Uj+J9f8A+f1fyqgun3S/8sm/Knf2fdH/AJZH8qXtTRYeiXB4o1//AJ/V/KpF8Ua9/wA/g/KqA065/wCeTflUo0+5x/qT+VS6xf1eiWz4q10f8vg/KlHirXj/AMvg/Ks9rC5/55H8qYbadBzGfype2D6vRNVfE+vk4F4Pyq7BrPiKRCxvQPqKwLfzVlH7snn0rr7O3F0is42EDpWcqzRxVI0YuxkyeIPEEcgDXg/KmN4j18vj7WB+FdLcaLDPbNcEgNH0HrWKbEvEzBOR7Vl9ZZzN0Si/iTxChz9rBH+7UY8U69u5ux+VdBZaOtxpvmSKAfeqNzoACFkFUsSaRdFmc3izXQMfbV/KhfFeu45vV/Ksi6spo5yoQnFRpZ3Lf8s2rqVXS9zshCizc/4SzXSf+Pxfypf+Eq13H/H4PyrJSxuc48o/lVgWFxj/AFR/Ks3VN1hqLLw8U69/z+D8qD4o17H/AB+D8qprYXH/ADyP5Upsrjp5R/Kl7Y0WFolj/hJ9fB/4/R+VKPFGvf8AP6v5VU/s+4/55H8qT+zrj/nk35Ue2K+q0S8PFGvf8/q/lR/wlGvD/l9H5VR/s+4H/LJvypPsFyeBE35Ue2F9Vo3L3/CVa7/z+L+VOHirXf8An8H5VnHTrof8sm/KlFhc5/1TflR7Ut4eiaX/AAlWu/8AP4Pypf8AhLNdx/x+r+VZpsLn/nk35Uz+zro8+U35Ue0J9hRNVfFmuj/l8H5Ur+K9ecYW8UfhWSLS5XjyT+VPSxuDyYm/Kj2hpHD0WbFr4v123lDPeAge1et+BPi40VxHaXjBiCBnpXhj2zo3zKRSxyNbuHTgg9RVwqakV8DTqQtFH6EaFrEGsWKzQsORng0V4V8FPFktzPDp7yFjjuaK74y0Pg8ThuSo4nygGOa6/wANWcU7AyAGuNU813vhFN65rysVJwhdH1jlbc67+ybQgfIOnpUkWh2jOGKrj6VBq91JY2BlXsK4dfHdyCUzxmvDpRxFe8oPQ8vE42FOVmej/wBh2B6BT+FMfQbRRnYv5V53/wAJ1dq3FKfiBesNpHArq+qYpq5xyzSkjvholpzuRQPpVOXSoEfCxA/hXDP4+vDx2qE+PLvPSqWExL2YlmtFo9AGk2+ATEB+FSw6PZtIAyqB9K83fx/eEcCq/wDwn98D0IqvqOLfUn+1aR7CdB0sOoDrz7VYPh7RdmWnQH6V4p/wsC+3/eOatWvjHUb26WLJ5qJYHFpblxzOkeqzaBo4GY5lb8KbFo2mDqV/KuPN9qNvGJJA23rzVO58RXcMRlJIQd6h4fE23CWZ0+h6D/ZGln+Jfyqpc6fp8YIAWvKp/Hd5G52MSKh/4Te+uOOc1vDBYrdsSzSmtz0aWxtHyAoqTTdCimclkAA9q57wrqM+q3AWfNelwwG2t95GAKwrRq03ZmNXGqXwjLXSba2KsVHFas9xaG1K7wDjFczc62vmeUG74rCv9QuVvQqE7DWM1NmMcUupqX1lE+64TBYdKitpZIk3bOlZlxqdwjqiAlT1pTqe2A7uKmNJy3CeKSehaubxTIXJ+b0rDnjW7nxI+FrI1XVdkjOjVzk3iadTgHmvQpYObXuiWNj1PTrPR7DaNzrWtDo2mkfM6ivH4fF94MKp5qzJ4x1KIKTkZrR4LE9GdEcwprc9hj0bTQfvLTpdJ05XUKynNeQt431KJQWyBQPHd65ByeKzeCxfc1/takj2MaLpxXO5adHoemH7zqK8e/4T+9BAJNJJ4/vg/wArGksFiu4v7Ypns48P6UT/AKxfyqX/AIR/SlAPmL+VeKL8QdQ9TUrfEG/2dTTeCxXcbzeFj3KHwzo7xBjKo/Cnr4V0Zmx5q/lXhifEjUVXbuNSx/EjUc/eNR9Sxfcz/taB7tH4P0RwczoPwoTwXoTvhrlB+FeF/wDCy9UU8E1IvxK1PruNH1PF9ylmtM98Pw/8OBc/bU/KoG8EeH1RiLtCR7V4Z/ws3VCQN5pW+JGo8fOaj6ri77kPNqZ7SfB+hBSTcKD9KzrzwzpUUZaN1b8K8kb4h6i3O403/hYV+RtJJFbRw2JW7FHNYM9is/DGjyQb5JVVvTFMbQNJSUr5i7fXFePHx/qIOASBQfHWoyDqa1dCuTLNY9GeypoGjE8yIB9Klk8O6KmCsqHPtXjcPi7Vbg7I9xI9KSbxpqkJxISPrUqhXBZrHue4f8I1oIgDCdC2OmKrroGiMTulQfhXiyeO9QIwHPPvUcvjfUkPLEZq3h61hf2vFPc9pn0HR1UmGRXrKk0qzzjYv5V5UnjzUY+5NK/j/UC2cGl9Wr2uW84j0Z6vBotix+cKB9KtzaJpSxZV1J9MV48PiBqBGBmnR+ONRkfaCSal4esa083i92evJoGkOgJkUH0xUlx4d0aK3V1mUseoxXkI8Y6iH5Jp03jG/aMfMamNGtfUxqZvDoz07+z9JUcsv5VXuNN01xiPax+leWr4m1GaQKM5NeneB9Lv9RxPeowUc8ilXlUpR3NaOYKq7Il07wiLy5Ae3Cxk8tiuqfwvoWhqsplRyOSCK0r/AFmx0S08vKhsV5H4n8WTX1y0dvISDxxXkp1q0tGe1T1sdTrXjS1s1aOyjUY4+WvPtQ8X6hdOQNwB96xrneoL3DkN1war2zmSUcZWvWpYaLXvI9ejQhtILrV7xs7pGz9az/tt/K+FZjXRx+H59SmAt4y2fSvS/Bnwkur6ZDeW7BD3IrrjGEdLHLjY0qJ4vEmtu48qJ3ro7LSvE0yqRaSc19WaZ8INLtUUvEMj1FdJF4M06yUBIFI+laVIQa2PmatdN+6fKNl4W1+VC0lu4IpJLbX9NY5tXAHevrOXRrSFPlhX8q5HXdItpYnXyVGR6V5MqKvqKnUkzwKy8WXtvKI51Zexya6e28QWOoEQTxqc8bjWJ4r8NNDK0sCHA54rjoJZbeThjkGsJ0Ul7h0KtJM9YuvBulXlo11bSKz9QgFc4fDotpsSwBV9cU7QPE8tsyLK3y+9d6Z7LWLEmMqZCOgrljUrQe51qo2jhP7K08HOF/KrkGk6W45ZRXG+LLzV9Iv5VWNhEOhxXMxeL9Q7ZzXtQhVlG9zzq2Y+ydmewQ6LpTsQXX8qmOh6aoJBU/hXkEXjG/Q5YkVM3jy+A2qSaToV5PQx/tePc9RXSdObPC8e1VrmytIgRHErfhXmcfje+U/PkZpJfHF4rADnNX9Wrrct5st0zumgRpMfZwB9KvWun2rkB41X8K85TxrdEZxTn8a3gXKinLD1hRzpdz1mPSNN7lfyp6aRpLyFWdQPpXj8XjnUXk2Lmlfxnfq/JIqVQrW1Kedp7M9eXQ9JadlLrtHQ4pY9A0kyEM6gfSvIx4z1BlHlsSaSXxpqca/NuFZSw+Jb0ZDzdPqeyroGiZ5lQfhTZdE0VR8sqH8K8UbxxqWOCah/4TnU88lq6IYXEJak/wBrxW7PbE0TSXPLIPwqT+wtHHG9fyrxMePdQUcE0Hx9qOCcmoeHxDehaziHc9nk0HSScB1/KoX8N6YVyHX8q8cX4g6iDyTUg+I2ojjJxS+q4kr+2Ydz1pPDWns+Ny/lWkvg/SfKDGdc/SvF1+I1+Oam/wCFlaiVxk1m8JihPOY9z1x/CekL/wAtl/Ks640HTom+Ta34V5c/xE1Ju5pg8fXzn5s0lhsSuov7Yg+p6rHo2neUSdoI9qSPSdPZWJCjHtXl3/CbXpHGaQeNr4dM1osPiLD/ALWh0Z6aNItGkwEXH0qaLQ7NrtUZFCHqcV5gvj29jGMUN8QtQ2/KDmo+r4gX9rxXU9gk8OaOg4mUn6VD/YOlbf8AWL+VeON461Uned2KT/hO9Ub7uSabwmJezBZxHueutoGmknLKB9KxNR0SzTITBH0rz4+PNUI2sCKguPG+oFPmBxULB4q+rNVnEOp1Umn28Em5AG5qZsFl2Db7CvPP+ExujJ83c1t2XiBpnUk9a2lhqsF7xxVcxjN6HbFd9qSzbcdvWqtuybtrKMVXF8ZYQFPWqRnnWbaAdvrXJKnJHNLGLodDK8aReXGcLU0McRtiSc1zxkuTNtAOz1p76skB8ouAafLJr3RvFOMbovPpttJMWIHPtWja6RpxA3MoP0qosqSWCzIcsRXM6trN5YqWizmm4VZaROzD5hy6yZ6HFomm9S6/lUzaPpmPldTXjx8dX6DBJFRr49v/ADMAnmqWCxXc7v7YhsmeyR6PpzHG5fyqddA01jzIv5V5dY+KNTuJE8oMwJ5xW1deIL6KRVTPI5rmqYfFRe41m8e53h8OaXtyJFP4U6Lw7pLffmUV5ZqHjW/syFyeayh8Qb/dyxFaU8JipK9wlnUV1Pbn8L6RjImUj6U+Dwto5b5p1H4V4vH8Q79vk3HFPPxBv1PDGpng8ZfRkrOoNbnun/CH6Gy5Nwv5U1PBujM/+vXH0rxiH4iag4C7zxWjD491Djk1Dw+LjuxLOYX3PXx4J0U9bhfyq3F4A8OuhL3qKfpXkg8cajtzk1E3j2/Xq5FSoYm+5Ms3jfRnr/8Awr7w2M5vk/Kq8/gjw0ilPt6buwxXkv8AwsG9Iy0hH41taNrM+sD7T5pO2nP29Nc0jXD5lKc7JmN4z0i0066KW0gdfUVwDtnIxXfeLHLZZjk15+W3EmvSw0nJXZ9fhajkj174Duw8bxAnjaaKb8Cf+R3i/wB00V7lPY+VxqXtmeDjOa9F8GcQMTXncZyfmr0vwiiDT5GHWvMxjtT1O6V2jc8TAP4edh/dNeHgEs3+9Xt+uhn8NSY54NeKY2M2f7xqMpt7KR8ZmjamTraXHleYF4qI5HDA5+ldB4dnhurtbaf7ldbfeHdL2B0IyfavQlV5NGeTGLkeb2tnNeyFI1ziqt1BJA5R1xjivULHS7S1O6HlqzPEOgeem+0TLdTWcMXFTsVKm0tDzdm29KY7DGX4rVl0K+jkxJER6VQvdOuYD+8QivTjVjJ6GXI92FrYS3X7+NcqvWu08O6JKZ0uinC+1Z3hIK06Wjj5XPNeseTZWGn+WhGWFediq7TsbQLF1BbXWghWA3Y9K88vrGUo1vMuLb1rqY9TiT9yz8VlavOZomRB8p7159KrJy1NWkjyvUYo4bto4vug1reFdOjv7uVZF6dOKdeW1vLchF5fPNel6F4etbTR4rqHHmuPmr1auIUYEbbkPhyyWxvxkAKDXceItUii0wJbkbttef315JZznHBzUj6j5tqTcNjjivEnepK5rFsxo7u4bUC8pO3dWrd6rGZFWM8YrJhliubrap4zWtPaWECh3fnFdEqSsbKpGwr3qCzZuN1cxfau5BQNVy8vrXmKN85rNhsDc3G7+Grp04pXaOabctjKeG/uvmRSQa1dH8KG9nH2lOtbyC1tIRFkbxWrY38EShlIzWyr2VkZp8ukjPtPAlnFI7ypgDpUI8MwzXLx3Kfu0+5XRT6/b7QrPikGq2UiDLjNc88RU6M3TizkL7w0xcK6Dyx0+lV5tC023h2qP3h6V0uo6g0rhE6UJYwSqskpwRThiJ9WZyijhW0BnJIX6VnXelzWhO5a7XVpmt1P2cZxXG3eoXM7FZhg16VObkjF2RngE07nFSpGx6CpPIcDpXTzqxg3roVRGSelTCMqM1KYmVQcVJ5blB8prNyY0myHkjtxTgTjHFS+TJwAh59quQaRdz42Rk5pObXUtRZmqO5FKV3HPpXUW/g/U5lysBqX/hCNXTkwcVjKqkbKk30OV28YFOVABz1rrYvBWqsf9RVhvA+p4yYay9urjeGmlocgke4dKsDai44zW5N4X1G2BJirNbRr9pCojOa2VWLRh7KaepHZanJZXAMeOTg5Feq6P4V0bxLZCRwDKRk4ryt/D+pJ8xiNemfDaa5sJ9l38q9Oa48RNqN4s6adJstJ8OdMhuirJwDWF4t8GxQBTYpnHWvZLryp4S8BBauI1iWWJisq8V48cVUU9WXKirHkDeH72O2acx/KtYTyEOVI4HWvY3kil06S3IGWrzrVPD1ykrSxplM5Jr3aWIUo2Zg6ZjW1tLO/yLkVuaXpkwvwGXinaTbtFgEc1vxzJBMGPBonUXQSg0VNR06GGLeg+esoRBgARya6GeRJgWY8VX0XTzqGsiJVJRWFYe3UU2VCg5s6LwT4QXU7pZLmP5QcjivVL/V4dA0828JRdq44FTxx2GgaBG8LAS7ea8f8Va9JczOFfvXhupLETaPqcDg1HoUfE3iCTUrht0hPpg1l6Xb/APLw/OOeax1824vFzzk1uXTtY2WzpkV6lOmqSUT63DYVwi5TMrWrn7XqAVT8vTiun8LeFb3VJ4444mZG68Vj+EtDuNd1mMLGWQtX2N4C8E2emadHJJGA+B2rtVloclfHRpp9zJ8D/DO2sYIppof3nU5FexWWnw2sKxoiDA7ClhRIkAQDipXl8sb2OKqKS94+RxWJqVpasR055FUpiCcEjAqhqGv29qCXkArj7/xhEWYRSZrirVlcinRnNaHXXBg2nLCub1AWUqsCwrkrnxTO+4KTXOXGv3SuWcnFcbqqR6VLCzirs09dsYJY3iUAhq8W8R6QdOvGEa4XOa9NOtic7sk461geIlhvLN5uC2KLrqKfus82SQkYre0LWZ9Pu1Kuce9ZVvaksTjvVs220bh1Fc9RJ7G0JXPTL6xsvFOjL5wUyEdhXiPiLQJNDvHKpiIHjivQ/D2sSQXAgZuBWx4v0I6/o7GzQPLjPFThMVKlO09jgx2G543R8/NIJWwKPs7l0KD61YOk3UOoyQFDlDg1r2kCxhvOGCK+jnVVk4nzE6bTI00yKaDdIPmxWNdQLA5Uiui+0LtIQ1k3NrNdvuVc0Kq+prFXRmRkZwK14dIuri0EqJkGjTtEuDdq0qYTPNei6VFboy2wxtxWVatymcIWepzHhbwo9xqSG5j+TvXY3vgHSydwTmtiyVY9QWGAc11M8McVn5kxwa8epiajejOtU422PN5PCGi6VZG5lGCRxmvM9ZlR7po4MbAeK9M8by3N1YiKy5x6V5I1nfeaQ0ZzXpYWc5K7ZlONtkNGQOcUoUN2FXrfRr+c4WI1ox+FdT4Pkmu6VZx6mXsnLoc6bcZ6UjQr0xXYx+D9TlAxDUx8C6rsLeRWf1lD+rS7HBvCo7VGYRjOK7oeBtVY8wVFceDr+Bfmhq44i4fV5o4byznGKcFIGMVu3Oj3FuTujIrPMJD4Kn8q09o31JdJohjUHqKc0S9qsLbseimla2lA+6aqM11M2rFZW28HpS7+eOlPNvJzlaZ5EgGAKJTT2Fq9iaKH7S2EGTWkuhXAgMhSsVJZrNt6jpXSaRrU1wypMMJ3pSulcaTI4LDjZcLhfpVeXT5YrgtbJlO3FdWRbTHGadDbr5uwAbK4Z4rldjpjBGbYaDFMnmXiAAio7nw0JmKomYx0rfmnSOPYxwBUOm6oBPIs/CD7tT9Zcti+VHIz+ESisxTp0rnzHd2U+ACADXq13qFu+RkYNc/d2ltIGY4ya0jXe0jNrsU9G1BmiKzH5u1ac17KoyuMVy1wGtpcx9BVm21NZMRyNzT9mpak8y2OitdYfHlMRtrH1WIPN50ZNWFtS37xPuU5kGzD/drBQ5ZHXFpxsy5oV9IyeS54HrUWrMJJWTjFVrOSOK4Ow0+8ILeY1TGSUjKUX0OU1KzMeXA4rLgH+kqvYnmuo1kFrYbBniuctExeKX4Ga9SlLmiYQTuekeH4DFbjyFByOciujhsI5IGllA3isjQhmBDByAOa0bnUUS5WJG+U9a8ytJuWh1dDm9a0bzw0+3ha4u5011BkC4WvaIUtrlljbBjbrXC+NEt7GZ4LXla2oVnflMJRbODVhHyOtBueeaiht7i5m2xrkk1qQeHNQnbasJzXpykluQoO9htq4Ygr1NbJMsMSuw4q7o/huW3lP2xNoFbctnaSDym6CvNnXjzWKlSkjD/tRPKwTzj0qhJLPPuYDgV2Fn4cs58kngVm63b2+mlYo+jVCrU5S5UQ00rnLGRmiYPXpnw8Uf2U+K86uETyWK9xXonw3ydNcHpXNmkbYfQ9XKnzVrMTxbH8jYrzzG0kV6h4ujAgYivLXb5z9awwDbpn6ZhWkj2H4En/AIreL/dNFN+A/PjeL/dNFfRU/hPmsZ/FZ4Wq/MK9R8GxBtMkJrzAcMK9U8Fn/iVy/SvJxybpnpvRGvribfDEmPQ14hIAQ5Pqa9010Z8MyfQ14ZMh2Nj+9WOUu0H6nxea61C74ZtZ5tYURg9a9li0OaW1UEfNivO/B2saTY3CfaEHmete8aNPbajbpJblMMOmaMxqy57pHnU46HAyaTLaHJFIkYjYeYMg16TqWhmWLcFGa4zVtKmiUsFPy+1efTqc2ps4aXL2l6Ro15bvLcwKxXmvMPiFbWLXBFhGFC+ldjpmpNFb3MTEjAritSdLmSTPJJNd2GqyjU1MGtSh4Qht4xvkX94OhrqdRux5e3POOK5WzH2NGbIBofU/PlCFua6KqlOVw0iPW5/0za5yc1vXGmTS6WbiNsDFcwCqXmXrq3v5F0QhHATHeh0rJWMpXZylpb2328rIuXB612FtqywxfZ1bAUcCvO5NQFvfvKx61JZ6v594xycV1youUNRU5NuzOtvFFxL5j9M5qlfTROqxoOnBqrLqXnII4zzRDayMwZgea42lBnXNu1khYhHb/OowaZd6msq7W61PeeXBFl65e5u4mkLJXbCPOrnO4uO5YYKJhIegqZL6UNiFsCqMV0kw8vHJpFDrcBFBH4VrGOlmY81maObmaXcz5NT+bKi7Q3NK1jdR2onB4NWtNsn1I+UhHmYzzWUoxRq43dzOV5Z5MckitW3hJQ5PIqezs4o7t7dh844zWiNAvQXlUjYRmuaVi1oYaNLLLtB6GtbZd/Z8+ZwBUMVlIZGWMYYVBdPfWriN2JDVKSRVrmZqIumjY5JxXJyCZnO5TnNenWD2jJsulyWptxpGmm9EqxgReldEMRGHQpYWUjz61guJWCKhyfaujs/B+rXoDJkA+1dtbXvhSxA8yFd4rRHjrQ7dPLtUCkdOKzliZP4UelRymU9TAsvhlqc0a+Y/6Vv2vgGCxAN7tYDrWdc/EC9LH7JLtHasC98Ya1ckhrg4rByqSZ7NPJrLU9OgsPBFog+1WiMwq0NW8AwjEVmgIrw6bVruYHzZCT9az2un3E7j+dUqVR7s6Y5XGO6Pe5fF3hmAYhhUVk3PjLTpJAIlAWvGPPdzyx/OrkAZiME03Qlbc9Cll9PseuReJ7U/dAqdvE9oEw2K83tlZEBJqC8udrkA1zOlJ9T1Vl1JR1id5P4l012xIoIqSDxB4ZQbpIFLV5JcXDE8E1XQyStjJrohh5fzHiYzCUo6pHsc2vaBcgrFEo44rC+3FbofZnCgmuFt0mDEISCKSa6vYHyrnIpyw8npc+eqzpQ0se4abNe/Z1zPncKL3TLm5QySvmvJNF8WalHdpDNMSCcCvTTrkps1LODuFcdTDOL1PJqS53ocvqYktZDg4xVBb154jG7ZBrUvpVvCYwPnasF7Oe2nCMfvVrB8qML2ZKsIQ5UVRu58SEYOa6/SNOE+PMANUNZ0dIL4uF+WojX96zByRi2L+fIsbDOTXrXhDwzHZxnUJU4cZFcnoXhWW6lSaJeM5r1rUT/ZXhOCPIDBea4cVWvpE9XBU1Jnn/jXXGQNBE+AOMV5lMktyS5Oa1NY1AXd/IrnPNSaZGlzGwAHFdVGCpq9j9Ay/DRa1MvT7UqzSOPu0+9kW9nEK89q0bpVs7eUHgmsLRH83XEDHILV2J86uuh6OMtRptH0T8HvCttBYJcSxDf1yRX0JaKEiVUGABXlHgWRIbKKGPjIFeowzCC33uR0qIzbep+b13KcmXpZ1gXJPSuV1vxGFjaOJvm6cVjeKPFsNuGjR+enFc5o8j31yLu5O6E88061a2iIjh38THXVlrOpS7/NPlntVi20JI0/0jljWnPrMMURjgIXFcpeeKGiudkj5ye1cUneJ3UIXehuyaLaDnYMVVuNK0oL+9QEd6py6072ZkUnpmuAvvFtwbhlLMVB5rlgnzHoVKclHc6vU/7Ctrd0ghAc159qV2PJeJOlJca9DczKMNk9a07PSl1IhkA5rrkro8xwd9TmbKDKEsKllVQcYrqLvSBYxlNoBrmbsBHNYRTvqaJGS5khut8RxzXpPhHVQU8uY5yuOa84ldSxIrY8OXZe9EaNgg1hiqTSTRpzxasyXxVo0FpcyXcaAeYSc15vqFwsbEDqa9q8WWMuoaSDByVHNeHy6fcS37xODlDzXZgajqKzex4WYUlT1sR2od3wO9dDa6VcNhl4FQafZql9ErDjIzXZ6yUsbRJIAAAvNdVapdpRPNpNM5a7aWyHzNVjQ7iW4u1dW4zWFPeS6peeUhJycV0FhAdOQIQQ/XNEovl1Km1c9GsbPy8XefmAqlq+oXDqY/N4qhaXl7LblFkGMetedeIPEt1b37wCQ5BxXJDDSm9DpoSi9zqGMxmJkkBStK3uPDFuubyBWfua8vi1bU5+fN+U1Oba9uhlnJz712QoTjpc9CPsm9UenjxB4Vg5it1FMPi/RS4CRjFeRXlncW3LE8+9Vo5dp5JzWzotrc97B4WlU6Htz+LNOA/cKBTF8ZQjh8YryW3nORkmtLKyREjNczptM96GVUn0PT18b6ag+ZRmpF8Z6BK37+JSK8anUhjyaqNuxwT+dbxpN9TGrlNNdD3f+2vBFyv721Uk1XlXwLcDEVogY14aJpEP3j+dTR6hPGco5B+tOVGfRnlVMpi9kes3HhfTrvJsVVAelZ0vgS7bOxxXD2/ijWLcgRzkCuj0/wAc6lFj7RNkd6xdOpHqcFTJr7IjvfBeoW6lycge1c3dWktqSrIeK9Lh8fadLEUuuc9az73WfDd8fkjG41cKsqfxI8uvlEo7HlV25KkFajsUvGlAhyBXc3Wj2d5L/o6rg1qWWg29laGV0GRXV9ei1Zo8mpgpQMLT3eIAXByatm9Zbj5D8tVL9WkuCIRgVEqPbqHmBrnajUdyFBxNlonuE3M3FZN4DCwC1q29lfyxCWNsRmkuNPbbiQgsav2SSJk7HPyXD7Rk81XlvnHys1araPNGHkk+71Fc3cxu8+xAc5ranTTJ51YnmSSWJpM5FZYVlk3rxitAzPZx+TPk7+lRtPAsB+XmurbQybW5ct9TmEXl7+PSrYujJFtPWuXiuPLm3t9zNb9teWsseFHzVz1YtK4oScnZCpcKk2O9XZw7W4fOQTWbPaSFvNTpV/TJ9jBLvJQetZuCSudihJrYbdpmBQ3pWbNYA3EBjGMnmtHVpk4Mf3aqLdKXhIP3a0g2loZuDjudna6bexWSPaPtXHNYt7NItxjOGzXTaTqZkswisMY5rndZjDXu6IY5rib1sybN7G3o923k7Gb5z0NZfim3ia0aSQZlx1qtb3DW5BLYIpbq4OoDy2YEmqp03F8xN+hQ8B2sB1qN7xN0We9e+WWh6RKnm28AHFeSabZxWNoGwA+a9S0DUESxUsc8VzY3Etv3Tppx0MbW9J8mZ2C4U9K5caZJJNlR3r0u/jOoKNg61WtPDs0bb5ACK4YVrQvItxuc3Bp0kUHyjBxXn3jKCeK5jL5IzXtF7LbWkLFto2+teT+Kde0y7m8raCy8Vvg5uVTmSMakUkcqoElofXFei/DrC6a4PrXno2m2Zo+BXe/D5x/Z7Z9a683beG0OvKlauX/FwP2ZyOmK8plxuP1r1nxT89i+PSvKJUwxz61zZb/D1P0rD7XPXvgKf+K2i/3TRR8BRjxtF/umivpafwnzOM/is8S25YV6t4Jizo8x9q8txgivWfBH/ICnPtXi5hLlpnt4iPKjT1tf+KWkPsa8LmIKuP8AaNe7a3/yKcp9jXgsgOHwf4jRktnB3Pz7NG/aGbNM1u+9DyK7vwD4xu7bUFillbZkADNef3KknmtXwnGr6uoZwgDDk17uJpQlTeh5tNs+0NAlXU7BJWPBGeaq63HaRwSKyqTWXoOq6dbaDFENQRXCjvWR4h16FYziQP75r4505Kpoj0Wv3dzj9UiSM3DRYGc15/LIwlfcMc1vaprXmSkr0zyKxLiYXqFoYdpFetSp2VzGNKc1oc3qt1LHKAhOKbpxmllD7Tj1q09sZZwsq45711mmw2EVgUKrvI616HtIqOx62FyadbWTsc28wjvMvzUWo6pI0JjjYhfSpNbRIJWlVsiufM3n9KuK5tTz8ZhHQlyrUkjjNw3zcmtG3tt7iKNdrdzVzQ9MDv5kr4HvVu6uLe0ndY0BI71UqltEetgMu5/ekaFnoYtlWWRwc10ltaQTW5CYyK88OqXTtjzjt9K6LQ9RkCMHkrjqxvqfVUsuptWsU/ElhNGjMDwK8+80iUgnoa9Z1NReWEp3YODXl/8AZzrKxLfxGuzCtcrTPlc/wv1eSsjV0+3V4vP4+XtXVQ29rLp+4BRJiuUtYJYY/ND5Vf4PWrXn3ajzlDKn92h022fKJ3ZqJfrG5tJDkCoE1BtPuzNGcD2rAnuSZzOWwT2q2zo1qJGcN7VLptHbGHMbbawgcTjhjyTWj/wlJEcce4nPB5riJ5gYxtNR2dyPN/ec46VLoXRp7Fnpn9p28aKwxlqsReRcrmTBJ6Zrz2XUsOg3ZFa6X0jCN0fAXrXLPCy7m0KdmdVNYpEvmDHHNY9351wh8skVGdYby/mbIFT2d3DeDYMR571zckos9WjFLoche+dDPsdsmokYg5Nb2r6WEm83zg9ZJiFejGS5T6XCx02JYHO7mrDruHFVovkbpV/jy84rN2PfhBcplyZzioCOauzAE8DFQFPxqkzkqR1GL1q5bEhwc1CkLv8AdSrtvpt27DbGaU5pLcqlZM3beIywZBrJv7eRJCTXTaVpl0sQDoadqOlOSSUrihNX3PbtGcdzgJVOOlLagrJyCa1by3EDEFM0/TRbyzbHAX3rs59ND5DNPcTsTxWxkjBQYJqQ6JNIPuls11FhpEcmNkgI9q6uys7azUGeMP8AWuSeIsfA1W5SPKj4WuYR9q2H5eajOuzxOIXRsLxXsM89iYmTyRg1xOsWWn+aWitwSamOI5n7yKU1FWMKDXUMyoY8E98Vfu4zPD5ytkio2tbUWjOIQjjoayIdUmt5/KMRkUmtuRS1RlFOpKyR1eiXphUI5watahqEPmHfhqyVh8+zFzG3lN/drLuBMq73csM1yTo66Hd9Sla9j1jwXeJdTiKPgVc8aag32c2ob7grB+Gz4vQxHarfjuN45mlHR68ma9+x6GFj7NnkGpgrM7g8mrfhu82SlWPWqesRyFCy1T0NmExJOCK+hpRUqZ9RgsVd2R0fieYKke0/erC8PBm1mNh/eFT69cblQE9Kd4VG+9Rsd61guWDN8xrXSVz6p8GyrFYxyMRkKK39Z8SCK0ZUfJx2rzXStRmhsQsYJ4FaVnaXuozhnzs9DXkTm1KyPknHllqYjzT6prLM7EqT0NdrbA2lkEBxgVijRJbXV2k+6lb7KjQbd4rlqN89j1KSU42sc5e3E13KY4SQazTpM8k6mTkg11gsreDMrOMms99QhScqoDGttUjWFC2pfgtY47Hy3AJIxXJXmk29vd7ZIx859K6N7sxqJG5HXFc3rutfaGAht8sOARWcW7mqpp6Nj5/DVn9lMyBM4zWZp05srwLu4B6CooLjWGt3zE5Wq2nW17Pq6mSJgM9K6U9Ca1KEY3ubWq3j3dwEVDyK4vUt8dwVYGvXZNPgjg8xoBuArz/xLboVZwm0+tS2eM5e8cXPMoXA61BbXzWlwrocEmqsrlZmBOaqyMWdfqK25VONmZw1ke86Ni80J3kOcpmvHtbljstYuPl6mvVPCDu+iupPGyvJvGkqQatKCnJNeZgISjUYsxp88UkJp9zHNdIeAc11WqRCezEJcEsOK85tvNUCdCRjmtODWrmf5tpYJxXuygnqeS8NKNtDXsdAjtXM7uo71BrPiO1ssxBQ7AdRWRfXd/fqY4pmgzVa10V/KxdS+e/qa0jFWuznr0nB6iW3im5e5HlB9p44qW/8O3OoR/b9hJbmul0HSbCCVXntwR713NvLppAi8lQnpUSrqPwoKWx47p+iXGSrKRtqyUktnKnPFet3Gk2MqFoCqE1yGq6HHCS7TDFZRr8zKs+bRnner3ROAQayUPmHIGK6TWHtIzsADmsWGPe/yrwa7VL3dT7PKk9LsktkYsK6K1iBtmJFVLSydgAErWFtNFbsoQnNc85o+3p8qjuYN6ACcVksSDWvdwXG85jNZcsT55GKunJPqc1aS7kfDUMBjApgR81ZSLC7mroOWOrIUHNWwh21XH+sq/w0WMY4qGzpjFWM+UkHg1ArymT5Dip5UOcZp1jBvvEQnAJxVpxtseXjaSa0RuabFd+QJy5wO1dJZvLc25VmOPc1TmSLTwEDhxjOKpnV1U4RdlcE4cz0R8ZjKbTNu6s4Y7bdkbqzZ7u1eyFuwG8GsKTWpmumRmJWsa5v2N8QrcVvTw7R4rgztz4gjsrTy/bFY8eqSXF00hc7c9M1g3V8pgAPJqvbXB+Y78Ct/ZuwOk2dRqmrFo0iRuTxUaiCzhzLhnYZFcx9o82Qkv8Ad5FAupLmYbpOF4xWsYNIiOGdzqILKK6tZbiTHydM1i3UcRRiMcUye6vFCJCGCdwO9UpRcSHPK+1aLszmrQ5GU5VHlls8VNpm57hQOlMeylePdvwPStXTbTy0Dd6t25bHsZNQVerZo7bTbBZbdd/T3qe50KKZSsbKDUImNvo0bq2GxXNz6zdBztmI/GvMkm5WR9/Vy+nGGxHqkDWrlG+bFYbM65bkVtpqUczYnTeT3NRXtkk0YeM7R6V1UtNGfLYzLbpuJL4e1GRNwdjitie/jnmAA5rjVn+yMR0xWhY3Au5lYHaBSq0bvmR83Qw8nU5GT6vcSwsGQHFZ2lX0smpDcTjNds9vZSaW/mbWfHBrlUtY4brdHjrUqpHlcWj2sTlLhDmR1Mk7nCg5HFdhpV40Fmpbn2rhYZRHGJZBn2rpNKvkcruX5fSvKr0r6I8SFKaep6VpV39pRcLjNdI8Tx2pck4xmua0G6tXUAKFx3rcvdY06O2eN7tFO3HWvJ9lNS5bG54V8RPEU0M7wwuRyQcGvLobmWe43yHOTXY/ENIjftJHOJAzHpXJWUa8GvscHQUaG2p59eWtjdjk3WhUelei/D2IrpbsfWvOUKiHAFem+BMDRnNeZmj5aNjsy1P2pp+IED6dIcdq8kusCQ/WvXdeYf2NKQOcV49cZLn61yZe7xP1DDRtTueu/AU/8VtF/umij4CD/itov900V9JT+E+Yxn8VnjA+leteBFzok59q8mViBwK9c8CN/wAU9ck+leJjtYan0GIXNqXvED7fCsox2NeDGRSXGR9417f4imY+FZR7GvFrHSReBnyc7jV5RFRpN3PzzOFeorGTOQz4qxa2F6n+kW6Pz3ArWGgfvwHyBXoPhlbOBFtpQhA45FetPERijx4N7WPLW1LxBBIB50ygHpzW7N4ovZrNEk3EqOTXp+ueG7SW1+0W8aMT6CvPr+wSAOjIB+Fc31iFR2sdMr8mhz8WtGaQo3Wuu0SW3+zkyFc+9cO1lDFcMyvyTV6GK5YgR7se1bzjG14n1uTK0E5RN3VPJaUtEQMelY7XcqnarkUTw3MS5ZTU9jpct2m9lrCK6n0Smpz5YqxkX0086+WAWqvY2brKDICB713tjpNpAd8xGfesbXvLSQ+QBj2ropyv7px1sBFPnbuV31ARQ+XGcEelZjySSsWbJzTEhJ+Ymr8Xk7ArEDFLk5TSko7PQpqrZzmtbTpSsgXdiiOCycgNKBWrbafpaMrm5HHvWNS7Wx10a0IS3Lk0hW2C5+8K4+/It7nHqa628lstqrHMGx71yOroJLrg5pUE09Tz+IIwrwUk9jSsIFmi87OQO1XJpyYTCtsceuKxbK4ltMADK12ej3qXhELIvPtXRUrOK0R+Zw+I88v7GRpmP3fas5jLF8hbIFe0XfhC1uAZmYAkVw+seHIbWRihzippYi6949nDxucgGcjnNNYMDkcVckj2MVApPLBXkV0qS3PajQUkVSzkgk9K07e/KRFSaplMVJHbb2BockKOE1L6XRIPNSR3MsbfISKgWEowwKshMt0rklJHqUcKkWDdSyR4diTShcpmprbT7i4YeXGT+Fbtl4Wv53G+BgDXNOcEtz3qShCJzyxFsCtaDTLm4jASNj9BXo+ifDyxmCteSbD712NvoOlaUmIWRytefUxijsOeKUVoeHL4WvpWGYJAP92ug0z4ePd48wlfrXpr6lIXMUVqhA7hatW0N3OP9SVz6Cud42T2PMqYq7OSsfhpbRAFpVOPeugt/CWn2qZJQ4rZi0a7IOQ4/Gqd9pbRRtukYN6ZrlnOc+pksWktyA2FhEnGwVz+rpaCIhSpNV79pItyNIw/GsBwrsQ8x/E1dOjN63MZZr7NWuV9Q0K3ltmuDKoPpmuLvdOa1bzYpPyrpL6OR2MSOxX61k7GZzDL90etexQTitTxsTmvPo0WvDuvyW8wjlJwPWuzn1uKaDO4Dj1rzS4QQufL7elU59SuguwZxVSo88ro8KpU53c7O+8RLDlVfJ+tZMOsXFxKSsbOPYZrnLOKS/uQrk9a9L0GztNMRTNt5/vClVSpqyV2ZKLbuVrexm1C2MjKY/Y1k3X2fTWIdAxrttW1jTre3ZYJUyR2ryfWNRe6v9i8qTU0FKe56GBqqnVu0XZPEJMu1OE9Kbc66r24j2jOaIdIs2svNkkAasK+ihibEb5wa740kz6uriIqmpWPcfhzKrbHHXFa/jubdboCtcl8LLoNcpHntXU/ECbMCIg5r5erC1ZpnnqalqjzK5jSSIggVhR25t5Sykda7vw/4YvNdnWPym2k+lekP8EoxaCQKxYjkV7eHWhph66pt3Pm7UneeVFzW94bia3lTjJzXrD/AAV/eF2jbism78IvoF4u2M4U+lbTqWjYrEYjmZ1+gTgWKmSPP1Fet+GILe4sfMKAGvKtCEt3EqLHx9K9V8P20kMAQggGuCKUmcrd1djtd09fLLxrz6iuUn0+eO3Mwz9K9OltVkiw3NUpNPjdTGwG2satDmka4fF+z0PFr241CWXyI0fk44FdH4c8E3FyftFwWAbnmu6OnadbN5mELD1FVtS8ULZQCO2UZHoK1hSUVZm9bGuekSrfeCIvIx5uOK5M+HLGyvF86RSM9zVXXfG+utkRQMR7VyE+o6pqT5lWRSarkRlCDau5HsMI0SKyKBYice1Zy2mnCXz4lT8K4nS9Kv5rZixk/Oum0vR5Etf3jMD7mpcUY1G07cxYu51nl2IvHtXH+JdKaW0bYpzXfQaasab+uKo38KshVgMVnZGb2PnTU9Ke0BkbPNZcZDOuR3FeqeKdKWRGIHHtXll4nkXAj6YatOlkZRbi7nsPhu4+z6UQozla8l+IhUagsucEnNeteEUzorMw/g71438Qw0uquvYGsMDH97c6a9blSbRjxauqW/lhc8Yqxpmsx2pZWiDbqxLSJPMWNjweDXSS6RY2tg06SgvjOK9t0k9j0aOIhVhzcuxYS5S+vUwNik1o3kZspPMibzBjoOa4aDUz9r8onAz1rtNMkG1SW3r6nmsp03BHzWYV1XldK1iNNfkLbWQxj34qZfEPlMD5n610H/CPWWq2pJZVOM8V5Prscmnao9tGSVU8GopQVXQ8lNrU9Wstd8yIN52fbNYviLWJbmMxwuST6V5/p+pXkT4AbB4rrtGiEj+bdHAPPNS6Hs3c3hPW5mW2gXF4xlkc49667QfCdtOf3kyjHqadHdQruhjIIPpSGBrcGSKVvm9DUVZykrHtYfHcisjql0KwsnCCVG/GtOPSrBk5dPzrz2Jp2OXlf8TWxapJJH8srn8a8+dNtbnr080ezOpfwvp10Nu+MZ96qz/DCymj3rcJz71WtbGZsESPu+tbcFheBBlpMfWsU5U+p1LHcxw+p/Dn7GpeJ9+PSuXufDt8pKLA5A/2a9pkN3DFt8ouB61WTU7hX2PZrj1K1vHGNbnTDG2PCpNGvoWy8DgD1FIVZV2sMEV9Ci2sNSj2XKJHn2rm9Y+H+lkNJbyhmPOBXTHFp7ndTxqZ4nIDmkjl8o7x1FdXqnhS7gciKEsornp9LvIciSFgPpXVTqwl1NZ1I1EQSarK7b3Ymqk16ZTvXjFLNb7VK4qqI2UFccV2R5WeJXwimwluh5eR96s4OzSlzmrrQAmojFjtXQmkcEsuRWldj3NIJG2YBxVkxgioNh34Aq00YvCKG5ABIWwp61s6dpUrESEn1q3o2kG5lBda9Bs9Ci2quABWNWuonBWtB3OYiZI4/KMO4/SmT2q+UZCm38K7G80u30+IyrgkVyd7eSXLGPbhOma4lJzd0eFiLzZz0kq+bsGPpW3pUImYRnisw6fF5+9Hya39IFvFOvnuEFayvayPsOH6EKUueTHapMYYPs4PArkZslia9E1Cy0aeLzBdjcfeuSuraxRyqSg0oXi9UfW4irCSsmYQLIwIq9HfYXaxpZEjA+Qg1RuID1Wum3MeTKaSa3EvYvOyU7+lMsBNbHawIz61o6PCZJ18wcA966y90yxnQFWUEDtSlNxVjkoYCNSfPscs17KI9gc4NW9JjWa7AkbA96beaa8MbSRjcorNhN0TlFP4VnFKaZ6VZKDUXqdZqyw20Z2OCPY1gf8ACUtZ/Iq9KiaK9kXMqtj3qiNPSSf5zRToxWsjwcyppxbijtdH8e3AjdVRs461y+t67rN9eOYpZACegzW3o9nDH8qgE/SursNAt5JPMkRQD6isJVoQnflPkW3bU8kki1K8UNcLI23uRSRHyzsPUV7HqVtY29q8SKmSMdK80vNIIvGdASGNdcMWpK2xyzg5K5FDMFTnmvVPArb9JcCvLZrJ4ITwelelfDuTbpDg+teXmiTocyZ6WWK1U6DXlI0aUY7V5DOMOfrXsevN/wASWU47V4/c8sT71x4DSJ+oYT4T1n4DH/itYv8AdNFN+Av/ACO8X+6aK+mp/CfL43+KzxgMQOleo+DJwnh+5Ge1eWMdvFd74ZnKaLOM4yK8fFR5oantYiXutm1qkzXPh+SJRnOawPC2ixFMynByeK6LTLSa9syACVNaVto7wcIpBrz6VT2MXBPc+ExsueZl3nh+FsmI5NYFzpd7ZyCREOAa7hlntCXlGAPWuf1nV3VTwNp6VvTm5qxwxh0Cz8Q+XAILg89Oao6lphvkMqDg81gwMlzd75jgZzXSXGrLBY+XCQcDFbwpcrufR4DKvb2cjmYfD9j5zNd3HlketOupdP04Yt5BJisfUtQmmlb5sVkqsk8gUknNeitVqfRKgsOuSJoXusmc4WMYqzp+utBGYzGMHvVOTT0gj3PWNcTAPhDxWygmtDCVf2L5+p0N/qzyEmNvyrKlu5ZIjvGfenW1s8lqJmB2mt7StMtb3bG45NYSqRp6nLLGymzmBNIwwFNDQ3cgHloTXs+mfDWC8tw8UeTioL3wY+mOVMWMe1cssxgnoSr1dHoeNPaX0a5cMtQ+bcjgyN+dd/rNm0A/ephfpXNTW1tKcQ8tXbSxCqK9iHQ5dbmVFNOGBZzxVh52mmHc1Fd2dzb8spANMsm/fDfXS7WujwcbiakPdL8UkrXscDJhG6muktfNsJRJEu4VlRGM3kZFbhdggwPlrmqVHblaPBjvcu3HiLUGh+WI1mm4mvuJkxmt7SobO4QLLip5tOt1m/cjivNnNw2R62Glqct/wjjTncq5qvceGrpB8sRP4V6Tp1qX+RFya1jpNy2MxcfSuWWOnA+ooSXKeML4bvyeLc/lWhaeF9Qb/l3P5V7FFpMiAZi/SrSWNwg+SMflWbzOT6HQpJHlMPg2+fBeAgfSui0vwVZOV+2S+We/Fd/Dbaiw2+Vx9Kuw+G7m5YGSMjPtWTxc5Gv1hJGNY+F9GsgGimEhHtV1yYTttrUP+FdRZeFAhAZTXQW/hy3jAYpzXFJzk7nJOvK9zzuC11C7b5oTEK07bw7dO43FiK9Ch0qFTgIKvxWax9FFOMH1MvrL6nMaf4UhUKzDJ78V09toNvGo+QflWlBCFGcUs9ysELMxwAK6owRhUrXRzGvzQaZC21R0rw3xP4xkjv1VV4zXZ+OfEiymRInzjjivDNWn+1TsxOW7VvGCuePVrO5b1LxKblix4NYcmpXEjb0BxVUxAPmXpSk/NiHlK9GnFJHmVZSbNK31NcYkPzVmaheh3OzrSjTriRt6A1ei0qIp++Hz01JXKjHS7MNJy/DU5ER1YsMVPqFpHZ/OOBVYOpQYPWuiLJinOXKi9oKRG7ctgEHiui1WDUrmECziLYHaue00wxS7s816Bo+ofIMAED1rkqT5Z3Pq8Fk7rQVzziTRteckzQuKibRb6Iea8B4716jqurKoOFXP0rlbjWS5MTgbT1q1Vctkeg+HlD3rnDXdzPHmIkrWdHG80uXY7fWu4msdMuQXcjcazZ9NgGVth+Vdca3LE4sXQqKPJFbHT/DO5S31pVZ8CvS9atP7SvUC/MpNeK+HHlsNWVmyozXvmmmM2dtctj5u9eBj48s+ddTHD0Xb3j1DwB4ZtLKzhlKAsR6V6aLWExgbQa898O6ui2saBhiu1i1FTGCG7V6OHqR5NTkrQd/dC6tINpHlAV5z4s0O0uEdgBux6V22oavHGuCwya4XWtSEhbDZFY1proTT5upheG7aK0lERAJzXqFjATGCErzfRjHLqCN3zXqtnMkdqAeuKik7l1pX0HPGwXpTBEZFwRzV4DzYwRUfllOgro5bsxirIwZ9GeRmO44NZP8Awiqy3BZ3JruJGAjHrTIVUnJHWqdMuM9LnMHwnZOm1kB/CqreBbTzQyqMfSu9EC8HFOlKIOBS9mZyxEtkctB4ft7WHYqj8qoT2SxOVVcCuslmTYax5sSycdaxlAqnJt3Zg3MTx2zbFzXKXkjlyrjFeiSwqIDvFchqNkJJiVHFc7idbemhyt1YQ3kRV2ry/wAV+HILdxJC25t44r1PUSbTcF61zaabNrN2EK7vmzU81h3vY0dHtfsnhrcRj93XgPjO7WbV5lHY19G6+0ekeHmjc7SExXytrLS32u3Bi5G6qy1Oc2ycZzSSUUZjSSIwZR0qRtRuZYvLBJzxitO30/aALgcVfTT9NiXeCNwr3lNI7MvoVIxcWtzl4dK1GeXzI4Sa6i1ttegsgkdmze9WbbVVtnCRgYrsNK1dpVClQR9KxqVr7o61kSqu5jaFeazC4S7t2jTHJNc94hjhmvnkJ+Ymu61XUAiMCAorhdSa2lYvkbqyp+87o4sbknso6GbCYUAGBxU1xrDqgjUbR0zVaVI2jURH5u9WrWxgl2ieum1tz5SVN0nZli2vWj2vuzmty11ZZZY4ycgnBqNtEga3HkjJxVEaRdWzmQKeORXHPlZUb3udTeeXDIqRnII61oWDrAAc5XvXKW0l2433OcD1qaXU2QbIj8vesZQsro19o72PS9Ov7QSqxkGfSu60ue3vSI1ANeE6fdqQGL813vhfV3hvF+b5c1xThc76NWx65HokMgwUGPpUFx4XtyCdoH4Vu6NdJc2quccitN41bjFczpI9KNY8uu/DEhY+USMelZNxpGoWoJVGfFewm1Qc7RVaWyjkBDIPyrN02tjeFU8U3XJcpPZ4HqRUraDpN9EftDrET7V6beeHYJTkIKwb3wuu07FNZe8jrjWPJdY8E6OrH7LdBz6Vx974MvVz5EBYeuK9ouPDM0chdVORUDWuoxfKIvl+ldMcZOmdCrHg0nhjUYzg2xBqD/hGdRZv+PY/lXvD6fNJy8XzfSq0li8Y/wBWPyrZZrU2sNVrnhn/AAjF/uw0BH4Vbj8LyIVaRMfhXr8unzldwi/Ssi+tLhF+ZMD6VqsfUmcWIZyEVqljGCo5FW7bV3QYdcYq3JaMx+ccVmX1vFHwOtbxk6isz5vFVbaDr2/kvEOOVHU1zF9M6AxwpuJ71oFriMmNR8rVTlaOGb5+tdtFOOiPLnVtG5kRySQHdLkH0qheX9xLJiPIHtWhqkqSsTHWVbW808wVBk16EVbVnoYXE1GkkQie9zgyN+dTpa303zIGbNa8FnFE+26GCPWt+wjiZgtsoNZzrqOrR9JRg5rVnHiK+hHzxGmm4mTPmJivW7Lwy2pAAxcn2rQn+F2+2MkkJAA44rgWZU+azOl0+TZnjdpeyRglFqzDqcpkAdjXT6j4Zg0vzF24IrlzpzGN5lBwtdMa8Kuw4Yp0zYl1Jf7OdMAkisa21IwvgxgjNZoum8/Yx4FakVvDc42da0UFBG6rqq7mourRXAETIFB71Zj06ylw4nG49q5y4ga1fb0NPtbuWNwcmpd7aFzpqr7p3+l6SkX73dkVZv8AWPsyGOHkjisrRdYeRTFIflxVfUwjSl4jk15005SPAx+VezTlEejX+ozfcJFbtvoEhQNNHg1jaPqwtpQHxXcR6qLtI1TFOpHlgfKNyXuyRyWraMBAwVecVf8ACERs7B1fg5roLm0eRMuvFUBCYEOwYrzsRUdSl7M9PAWjO7NHWZEbw9MSecV5DMc5x616RqkhOhyhj2rzRjyfrXRgY2jY/RcFK8dD1z4DDHjaL/dNFP8AgQP+K1i/3TRX0lP4T53G/wAVniJDN83pXofgi1+2oYHHytwa4ONkSRd/3e9ei+G9QtbaxaS3PzgV5OKT5bHfmblDSJ6zpvhwWcAWELs+tan2C0giM0u3IryO48fX1nES0hCj3pW+IqT6E8rzdPevKWGlN3R8bUSj8R0HiK5SR2jQjb7V59rEbyQbR0FZE/jaOa5OZMrS6n4itn01DG3zHrXbToVKckraGNGcfaK5hzzSwPtzxmr0F2JY9hPJrPtHGoOecnrTUUwzkehr0JQsj9Gy2ouRWLUunySygKPvHirZ02PTIfMuwA2MirlndwrbtJKRlBkVzOsazJqEpQN8o4renG8SsbWgttyK8u5r+48uE5TpWtpPhc3rqroSTTvDeleYPOZcgda9S8MackmoxBV4zXBicYqXuxPDlT5/ekZL+CWtdCA8rjFZVhov2JxLtIwa+hta0yGLw9t2jO2vKWijknNsBzmvnXjZzbiXDD01qjuvBeoRRxojEdO9dT4h0OHULFZoUBY+grybS7mSyvwmcAGvavDuoQ3dmiSHPFedUm07sua5VoeJ694TMyulzHx24ryfWfDV3o9z5sMZC5r7O1Dw7FfglEBrhdf8DpOhWVBivWwuNnS32OZ1ebc+WRO96RDOOnHSpW8Ov/rIk4616rqfgKK1kMkQUY5qnFpbLCY8A9q9hY5XvE4q1CFZHk0ttc29ypAOBXQW0ySWmx/vV2c/hkSWkkhj5HtXGy2Etvf7Nh25rp+sKornztXCSjLRFmKaO3jGwnfWzaSyOiv1JpE0Qy2KyquWNbegab58ywFeRXNOqjWnTlF6nW+FdCuXYTsnytzXosOiBkG5B+VZnhayuoJAkqnYOlehxwKIxxXmVbSPdpSaRyn9ix9CgqeDRYgfuiuhe3IPSkSMg9K5fZm/PcoRaXEmPkH5VfS2RF4UflU4Q+lTLGSK0WhMmVlhGc4qby+KmWPA6U8IfStk2Q6uliCOMA1aEYNIIyKlUU7GG4owgrl/F0txFYMbfuDmupPI+lcZ4uncQ+Uv8XFCsiZQ0PnbXpbpriQHPJNchL8k2Za9U1vSGi3NIvzNyK8+1DS5i5JU11RaPMq0pGLdiOaI7a0NC0wTRDK8Vr6N4Xub/AWMkH2rto/DB0mwDSJgitnUstDOFFtanJTRQ2MOSAMe1c7fXQLb4jXU6mqTEx4rFt9MFzcPEq5xWdOaY3TsrHO3IF3CFl7VlTR+WMIDgV3dt4emmv2h8s4FWL/wqLa2d2TkD0rshUV7HZgqH7xM80inKSjJNd34fvUMYUmuAuozFfSJ6Guh0Hzchh0FPEU1KNz9HwE3FKKRueIZ9kmIzXIzXDsTk10GtyiV/l9K5WcMDg08PBKJ6WIqNR1QNcMOjGrEF80S7s81mMGzTgT0rrlTjJHiOV5O6NL7c4mWUnHNeu6FrwvNItoI3yYxyK8NeXjFdH4M1Z7bUXjkb5G4FcOKwynC/Y8uuop6H0doviKDAhST94vXNdIPFksSEGT6c143dW93Dbi9sifmGeKwW8avauY7pyCPWvJppyfLA8mdPldz3KXxBPeSfM/61nX2okHYzDJ968WuPiEgIEEhz9a1tE8Qz6tKpd8n611ToSSuzSFNNHufhSBZGWZ+tehxOjMqA1534PlEVsqynk12iTDz1ZTxUU5cuhxVaeuh11uNkAFK8igZaqdpcF4wCankXeMCu2F3qckotbk2yN0BphUqRinAFIxSqQx5q7tGTJll+UA1BcNlTipHXjioSpI5p3Y09THmaTzMDpT4ocMGYValg+bcBR8vlYHWsZtm93bQo3vzqVWsN4GDncK0rxniUsTWVc3P+jl881xTkzek7vU5TVrRZbtwRxSaBamC9JjA4BNRXNxJLeMBUrahDpNtJPI4U7DXHVk9kdcYczPMvi74jKIbdH5yQQK8NspyJ3mHJbnmtbxzrzaprU437lDnHNcpFKyjC19Dg6Hsqd+rO7DRjzam/c3rSDBNZ7XA3YyarbnYd6YVbdzXQontOo0vdRfjkXcDmuk0a+dZVUHiuTRWrc0knzgK56kVY9TB1JdUbmtXG6JsmuIuZcueTXT6ysvks3auVCFpgDRhtERmNXmVrC27SK+4Z5rXAcoGXOa3dJ0FLm1R9mTV2bRHjIVUP5VNWur2Z+cY7DOUrmZYahcQFQ/T3rqINRtbiHbIRu7VmT6LJHGpKYzVdLdrWQbwa45yvqjzVHlVi3eLIQVUDafSslY4Ufy2zlq7HTrA6ggAGc0mpeFJ4/mWP5u3Faxqrlsy/YacyOVQJG4EZroNJup1lVVznNZv9k3MDZkQ8V1GgaabplVF+euepJdCoU5I9Z8G3GpSLGG/1eK9KhU7AW615v4WNxaXCQOCMV6TCxZAe9crbO2EbEhUYphQGptppCMU15mzb6FZk4xioGgDdRVtwaiwaHBSFCckZ0tihP3R+VVpNPiKkFR+VbZXIqF489qydFG6rM5ebSULkhR+VRf2BFLy6V1Pkr1Io2KOAKxdKxrGozlG0SADZsHHtWFrumWMFqWlUAgcV6P9mDZOK5TxTpM15EqQr9auKaM6tVtHhmpybpZEtxwOlcbfTyxz4uOueK9e1nRItLty8y4ZhXm15p5nLySKeORXqUfM8KvDm1MZ7nEW6sO8invGLoCRXRR6bNcBgiEgV0WjeFJpo8mPj6V1Ov7LVGNPCuo7HnFtpcrrmRTVtvs2nx7ox++HtXpV74ZMMZSNQGqHT/Apu5w04GKh4zm3PpMLhIQWp5za6bfavciR1JQ+1en+GvCMSKmyMmXvmvQ9E8CWsUSKiKTXf6Z4ShslErIPyrxMTjqlRuKVkdXNGDtc5zw74XECiR4wMe1a2sXFtFYPCNuVHpXQ3M0FnblVwOK8x8SX48xwjferwqspKWhvSk5bnm3iKz+2zSlRnrWXovhtruzliKZzXQzyLEWEnVq7DwVYRPaMWAya9SlipU4CnQU9Tw7WvAxtJSVjIJrkpIp9JucYIwa+mPFOmKG3bOBXjnifRg8bzKtevgsxlVlyzIjT5PhMK3ij1eL5MGciqT6bLBc+XIuMVnWl7Npl2GU4wa7OOaC9sfPJHmEV71X3fhPXwVSDaU3qZrAWdsrqcE1njUZDISTxU9/ISNh7VluBGm5qxguY68wlGMX2N2xiW5kDd67HS8WzoWPArzvSNXhgZt56VeuvFkKOoR+BWdWlOfuJH5njZQlUuj3WzaG/txgg8VUudLYMdoG2uA0DxxbQ2RLScgVei8ZtfufIfIrxp4arTlqtAopPSO5b8RoLfS5F74ry/fnP1r0HU7vz7Jnn+73rg5jC0hMP3c134bY+5yucvhZ678B2/wCK1i/3TRR8B/8AkdYv900V7lP4TzMb/FZ4lICy4rvfCGmPNpkznoK4YEEjNeu+B0X/AIR+4PGcV5WIk+Q9jGQ5tzj/ABTYGPTnIBxivLlmvDC1uhbyyele4eJTE+jyIQN3NeaWDWUCmOaLLZ9KvL6v7t3Pg8yTVRGLa6BeSr5uTtq3cWbxQBHzxXYRajaJBsVABWFqc6Tsdi4/CvRVXnep5Fne8TEs7p7SYbTjtW/IA8ayA8nk1z9zF5S7zU1rqBUBHOR2pVIX1R9blWPcLU5MtajcukapGcA9azYYizZ7mrd26kK55FXNDsm1G/jEaHbkZ4qXL2dPmZ2YqspVbxO88G2ckmmPuFet+C9Ib7bG5XvWLoOhC2jiiSP7wGcCvZPC2gmJFk2EfhXw+Jq+2qvlN3P937xB4ntiNNKj+7XgtxM1nr25jxk19IeJrdmgaMDtXzn4psZYtTZgDwc1x4ZWqNMKbTV0Xdm9hOvc5r0XwhNkoCeleT6XrMc7Cy/jXiu307WI9JhaRztwM80V6E3KyRSqR1TPbpNYsdPsjJIVyq5614f45+LFr5z29ou1hkZBrktd+IM+r3DWdpMRk7etcjrPh2YlLiQ7mfnrmvYw9FWtW0OKMLtkV/4w1q9lYx3R2ntWr4ak1K8mUzSFlJ5rN0vQmeZVKH8q9b8MeGlgRCUxWtapSS5YI0jSUDQtNL8+12FOo5rN1HwZA8RdYfn9a9LsdNCIMLV/+zBIcFawjOS2MZRi9Tx3SvD08b+VKpKDtite18PtZ3wnjTAz6V6nHosCf8sxmn/2VHu5QYq22zncU3djNGsU+yI7LzitYqPugdKdBF5cYVRgCpwgHJFJRbNHZIqlG70gj56VdCg03Zg9K1UDHmZAI/aplj4pwXmpVGBScENyZEE7VIFp2KUEVUVYnRjSBTOlTY4zUbYzWtkIMgjgVmXumw3TBpU3YNaZHHFMbkYrCUexV2eceK/DzXlyn2ddqjtXL3HgaaWaPC/L34r2eS3SQ5K5pFtY8jKipvJBa+5xnh/wrBYW4DRDd9KxfGtq627rHx7CvUzEFX5RXM6poz314WYZT0oTk0S0r2R43YeGZLuPzHQk/Sr2ieFTDq8hePg+1ev2mhxQQ7RGBViPSoEkLiMbvpUXlEHSjuzhYvCsMNw04jAJHpXJ+LbNYLSXIxwa9iuISuR2ryL4kTi3tHGeorWlOTkejhIQvofN97GJNWlAH8VdZolqFg59K5oDzNTkbHU122j2haHd5igD1NexO8o2R9jhZU6S55GVqdqTkqtcxPC6v8yk13uo3tpbgq5Un61zsuo6fISMLk1MPaR0CvjKc9mc08eTkLgVNEkIGZFzW0ILe4X92VH41NF4beYZEiY/3q7FJ2PP9rG5y1ykJyUXFUInltbtZUbABzW5qWmSWchXcD9DWLLE+3PJraOq1PNxUVL4T3DwF4mtNRgWyvcPxjmqHjrwXG+66s0wp54ryTStRudLu1liZlwcmve/CniW18RWQt5yC2MfNXg4qjLCzVSitDkjd6TPB5NOeC4KOhBFdf4Wuf7PkVpBwDXoPiTwMjj7XboNvU4ri204xRMuwgj2rb65GpGzO+FCPL7p6lovipZbiOOJ8dutev6JdCW3V5GzXyXod1LZa3GZHO0GvZoPHVtZ2SjzADj1rmlTd7o4KlFxd2e5297EpCrWlDdBnryHwz4oXVJgyyZB9679b9YlBJq1VlBHl1bylY6g3CgcmkjmUsTmueF2ZQMNVtJWhj3E9aI129ZGPsknqbgnWkMimsWG8Dueane7VeM81qqopUeqNF2VoyO9c/dzyQyn5uKsPfhG2k9azNSkDgsCKynUNqcOjK99fB4iCaw7mcvblVNV7u6y5h7mq4YxKWkbgetcNSodMaKWpBII7WMzykdK8S+JfjORYpLe0m2nOODXU/EHxnFa2jW0Enzjj5TXz1qNxcandNJIWYE9668Bh3OXPU2NpNxVolIebeXHmM2S3U1u2+mKsYZ+ao2ljIHGARXW2ei3FzAAJFH1Ne3UqLZHrYKEFrMxHW1j4VOapuFZvlXFdLN4WmiyzyoR/vVlz2yWz4ZlOPelKV9j0o1YdSpHEW4CmtnTbaTzAQpFQ2l/ZQkCQA10thqWnS4CbQa55xm0dMMVTi9yHULYtYNu5OK4t4vLuxn1r0DUZI2gba64+tcNdn/SuOeaKKcYmtaVKrG6Z6x4LijmtY1Zc16Anh2CbDeVXn3w9kD7E7ivedKs98YJHavHxUryPlMVFI8217w5I81utuu0d+Kyta8JtFaRuI8tjJ4r3A6THIwZkBxSXeiQ3MOxkBpU27aniSpRbuzxXwjYMJ1VhjnHNeqPoEFxbgtGCcelV4vCz2t8rxJhc54rt7a3C24Vhziobd9BLR2R5NqXhDzJSFj4+lW/D3hRrO8DlePpXp7WUbfwjNIloqHIGKdpGy5XuULXSYI5RJs+b1rXjj28U5VwKkAxWsV3FJLoPGMUwinZoyKvlRCdiFl9qZs9qsEAml2VDVtjVNNFcJmmtCTVgrSEU0Y6p6FNoiOtIIxjpVraSeaeIx3qWbczsVwvHSmzRRiFmZcmrJUdqY4DqVNTqZu7PIPGmm3Go3KrFkKG5GKw7/wyrQKscWDgZ4r2S60qOVtxQVAdHjKYKClzyvYHShJanlGieEYUhk3w5J9q6KLR0tLYrGgB+ldlFpqwBht61XubcY6UnJyVmb0oKHwnh3jBdQt2cwSFSK8+XxF4gs5c/bDtB6V7/wCItGS6t3OwE145rOgMk7AJxTp1YwdmdWrOn8GfFVbO6SLUf3vavoHS/F2m6xYI8IVdw6Zr490nwxJc6o+BjHrXWpr914UlEbzHYpxgGitCm/4erZgqLbuz3HxJO5RmifAryy9mkublsvnYa0T4uj1TTl2vkketc1JeeS8pY/f6V4Hsp87uelGaSsjO1mcNcIq9jXo3gguyogPWvNUs5b263dcmvX/BGkyw+WWFdNRR5VFmkJOzbNPxNpRewZgMnFeKeJdPmFhIq9ea+nNTsPNsSCueK8i8R6UEZ9ycfSs6UvZVEcyrdEfLV/blJGjf7+adpl9NbzeW75T0rovGOmtb373CIQn0rlrcCV/Q195SqKrTuKM0qifU3zD9qZpBwKwb8v5hiU9K1X1FIrUQx8OvU1j5NxOfWqppxOTMswk70xsOnM4yvekl0KWWNnAIxW5YMtv/AKwZFaZ1WzCFBH168VbrSi7o+QqbXOChintkZDnFd34KtPOty+D1rLvHtZlOyIjPtXb+A7eNLFmYDGa5sdiG6N2deVputqbOr6ev/COStt5Ary5U2ZHvXt+uLGfC8xUAcV4qx/eEe9efhJuSZ+lYKNmevfAfP/Caxf7pop3wJ48aRf7por6CmvdPCxv8VniYJdhgV6z4HjmOkTR7T8wrzCxRXuU479K9c8P6l9h08qtruyOteHjZaWR3Y6u0inq2kyNuRuhrnn8KRCEykgEV12oa2koO6LYa5y4vpJwUU7V9awwUppWR8Xiqiqy1OYutO8liB0FZ1yy+UIwgyO9aeoXzbvs4TP8AtVZn0gpo8F24+/XrrRHA1yaI5K4095Y88n2qODTJFVi6EYrroYIPKTLA5IFa3iOwgs9MieEAll5xUqu0+VnpYCg6lRNHm9tZPc3wgJO0nFex+GdD07RbVXklQsRmvLbWcQXGSuCT19K3GmvJ1HlXbMPQGssVLnXJLY92rQcJX6nslj40sdLnUMVfB4r0fSPilZNbAKgFfJUtvfowd3Y112g3GLIrJcbW9zXlvDUqa5okpufuyPpC68aadqKkPOqk9s1534kNncF3hdXJ9K8b1i51KO/Y214xX2NT6d4gvrXBud0g965KmC056e5cZcuiOh0jTvJ1qSduFzmqfi7XmnJsrc4KcEjvVy21RbpWeMBWbtWMuiz3mqySPnBNaUVJS5qvQudPS5g6ba3CziXaSSc5r0TS7Ka+RRLk49avaboESIoMYJ+ldhpukBQNqYqK9d1GXBcqKWm6CkTK2wflXdaZa+WijFMsNObjctdNaWG1RXN7PqTOZZsYhsGRWksahqgjTyxgVIC2a2pt7HDKROUGc0mzmnpz1qXZXVyGbkNRafinKvFO28VSiTzEYFLtp2MGnAcVfKK5CRigVIy80BaloLjDwKBTmWmgc0rAPJ4phNOIOKYQaLANzThzSbTSjNOxVxdlKEFKAaeFNKw7kZX1pvlAnNSlCTTtu1cmqj5EOyZAVA4xTNo64qc81BNIqLzROndFJt6Mzb/AjOD2rw34jRtNG4JzXrevarb2duzySgcdzXgHjjxXBN5iIQ341nSg1I9zB4fTmPJNSul06d+MlqxJNdu8kRzOo9jU+pSfbZ2YnAzWYbVAeGr6WjGKjqLEyquXItge+uZjl5WP1NIrSE53Gpo7Vf71XoLWHI3SAVcpJGMKbXxFNJJ16Ow/GrK3l8g+WWT860ls7TbzOBVW5uoLb5FUPjvUpc3Q3c4RWrKbXNzI37xmb6mlXUViBVkzTG1JGGBABVU5nbKx5q+W25hKo38BbW7ikYkqBV7S9Zl066V4ZCoB7Gs230y5uGwkZH4VvWHg+/uCD5bY9cVhVdK1pMytWfxHrnhbxnFqdsLa5f25NdHe6JaXsJMBU7h2ryCPQX0aEzfa9jAZ21o6N8QZdPlEEw8wA4yTXzdfCuUuagddKc6e5Lrnh+4sL0mNSfpXLXsuoQvlg4UV69b+ItI1dA8zIGI6E1Hd6BYauhjhAAb+ICqp4l0VaqdE5qojmPh/4laC/VJZCoB7mvWNU8cwW1uCkoY5A615bcfD+406QzW85z7Csy50rVM7XZ3ANW61Ko/dZ5lSmkfSWgeIIru0jlMg5ANdOl/G8Ry4xXgvhya6ht0jZyuBXVPrssUaxh+vGc1EuVanP7O71PQft6JMdsg6+tTyaiCQQ1ecR3jAiT7RuJ7ZrYt7l5YSS/Sud1oxL9m1sdTcXHnRGRXxtrHbVDtKFs1hXWvJZqYpXwD3NcnqvjCwsVaRblZD6ZqG5VdKYlFrVnY3OoQrL+8cKfWvOfGfj2O0ge0gky3TINcD4g+JUt1cGOBSgPGQa56O1fXX3y3XLetdtDBzXvV9jSKlPSJm32uy3l28szFgT3pI9ZtkGDGv5VfvfB91Gn7tWdfUCueuNFu4Cd0R49q9+mqDVkNwnHY0pddiIARAD7Uz+2roriJ2X6GsJoJIm+dCKnivFjIzFmtfYQ6IuFVx+I0Hv9QcHdLJ+dUZHmY5Z2J9zV6LUIZRtMQWpvJtpOfMApqPL0OpSjJaMx2MmOppFuZ4vuuw/GteS3gxw4qlJap1D1ScdmZzpy3RD/atzjDSsR9a0rC+EzqjcnNZLWyk/eqzaRrbyBw+aVSMOV2FQnWjKz2Pefh5bq0ytmvftKOI1UV8r+D/ABOunzJmvovwnr8GoRIdwBxXzNem+c68TSbjzHfpGCoNTpCMc1WtpFkXhulXIyMYzVRStY8G2thBApOcVIEAp68D1pwGeoxRydTOVk7ERUUbKl204LTsQQ7aKm200pRYCKipClJtosAwdaeRQF5p3FFh3IzTDUpppFKw0yOkzTyKbilYq4nWjFOA5pTxU2FciK560hAAp5ppUkcVNhEDqCDxWddRcHitMqahkjDdamSujeDOO1KBmQjHFcPqemKxJKZNeuXFpG8eCBmuavtJ3E4Ga45xOyMzymTTDbAzRjax9K4zXtMuboszAn617Nd6WykjbkVh3mnxyIUMYBopycHdG3NdHjmnX8+l3IjkyRnFdhc4vILeROrdaqaz4fIn3xpnn0qxao1rbq8xwE7GtK81OzjuEEtbm/pkEds8bTEKPevTtI8QaZYxqTOmQPWvn/WfFDzjyrdNpXjIrmU1LWHu1BuXVSfWilg3Nc0zJ1JO6R9Xar8RrOKAhSpArz7VfHtlfhk+XmvOZJHbR5N93ucj1rkUhvpJiFdjzW9PC05q8jBQtqejalbafq9m4LpkjNeO6zYGx1BkiPy56iuq2Xlun7y4ZBWJqLxy5y+9vWvRwjdN2Wx1UqXtHczYrNpolYDJPWtCLRzGofHNaHhiFZrh0kHC9K1Ltoobny8jGcV2VKjvZHk5phXCXN1OdZPsxAcdfWnoI96kIGB68Vva3pSvbxvG3JGao6fYMikSDI9aTl7p887ON3uWUtreeDIRRx6VraDH5J2KcAmqK24RSI5NwrR01TEQc5rz8S3KHKdOEfs3zHR65Nt8Nyx56ivHy+1zx3r0vU5HuLBoucEV51eQ/Z5Cp55qsIlFWPvMBiOZHrfwJbd40i/3TRTfgKc+Noh/smivoab9087GSvUPLdDtvOYSdx2r0jSrow2/lTJgepritIjWCVXhOQK67zjdxCMjD9sV4ddxZOOmmirq6RSykowx7Gs21j86YWinJNXLuyeBCJCQasaJaQwSi9LZK+tYUHyo+TqrXQx59FVLrEgxj1qTxHqccPh+CzTH7uneJNSO9ni6+1cBqGpSXSeW+c16FLmmznSlLR7l/Sbk3c4Td0Oa6fUbqO5tFids7RiuS8NQeVdGWXhcGo7+9YXLKGOMmtZU056H2eTwjTipTH3lspyUPSnaPezW8uCCwB71HayiU7SeWrYhtI7XHm4BNRUatys9fGKLXtFsdNatFqKBXUAmpm8OsGDRsQPaotGsw8iyJ0Fd/YWm9VyM14U6yhKx5sYJrmRxkOgsTudcn3p0/hwzjaqfpXo40wZ+7V630lfvbefpXI60r3RHLqedab4Va3Ifn6V1VhpADD5OfpXWW2lbpMbK3bbRFUBttW6smtQc+hhabooJHy11NlpKpglelXrSxSHHFaaIMYpcl9TN1LEMVmoAwvSriR7RjFPjG2pRzWkexzyncg2EtUwQCpABmnbQa3VO2piIq4GalWgDC4pwwO9bJ3JaAU6kJxRuqkKwhpwo4NJ0p3Cw6kpQaQmoEIaQUh5pRRYY7HFAjzUigGngAU7Bcg2UmyrBFIRVWFciVfWpBjFAFBFPlC4A0yXnincAZqGVgELZqLqIWbK9zcR20JdmAxXnniLxxbWW9RKuR71n+P8AxgdNgljR+RXzVrniS71C7diz4Jpx5qj0PawGHU2nI9D8UeNZNXRoUlIHsa8s1KKaVmYszVDHePnkmrkd4snyPXVThybn2EaNOEbROZmgcEjFUWQqa7K6sA8e9V61gz2hUniu2FZbHmYjCu3MjMXd2zUgjlPTNW7eLLDcvFdBbWcDx5rV1Yrc5IYeUtzlTDNj7xqM2ruecmuwGjvdTeXAhY/Sui0vwPK7KLmIqa5Z42ECpYaEdZHndtok0xHyHB9q7LRPBrSMGMZOfavUNO8EZiVEhyPpXoOi+DoYIl3IAw9q82pj5T0RwVPZw2PNNJ8CRxKJDF2z0qe81G10KB4jGm7p0r2pdGVI9mwAYxXnPi74fi+3ypnPXiuX2rlJcwqVVN+8eF63qQ1OdiHwM9BXHX1u6OSma9A1rwfc6a7P5bBR3rn7e0S7l8kDLZxivaoTileJ6ThCpHQ5m0uruCYFZW47Zr0HQfHF5ZBYSCx96anhGOPDOuJT0GK6nQPABuJlmkix+Fc+KqUKitJHnSg6bsbtj4rnv4l8yLr7VqRyW8wzIig1qWng+OAABP0q8fCIk5GRXhSgl8BzyTepgqsKHKEUj26SgndXSL4Rx1zUw8KjHeoXtHuQcci/Z2J35/GobrxNdWETeWpNdjJ4SJOcGql14UV0KlM/hTUFfU0jJdTxDxN4zvrvdHgqTXm93d30znzJH59TXvPiHwECxnjiyV56Vw8/hQTSlZI9r9MYr6LBzo01ojdU1U0R5tFC8j85Nbul3DWUynOAK077R00yTyyMGl0/QLnUZh5cZKnvXXVrQkrPY76NCNLWR3+i69Bf26WrIpI4rfn8HRXtv5wiHI9Kq+Efh+8UySupz1r2ey0VY7RYivAFeHKo1L3DhqVoKTPmTXPA7xszLEcfSuF1DQZbdiAh4r7I1Hw5FOhXyx+Veea54DB3ssWc+1b0sZOG7CMqUz5kNsyHBGKXbIOhNepar4I8hmzGQ3piuVu/D1zat88RAr06eOpy3OiOGT+E5bdIPWlDMeM1qTWjIcFf0qD7OM10+0i9UaLC1EVAhNTRwFjirUdsSQAK37PRwYhIwrOVWK0OqjheZ6lLTbKUyAjOBXpvh7xLJoYX5zx6muNFxDYrtUjIrPuL8yscE1w1YOeqPTnQhy8rPpTw98RIp2WN5Bk+9en6bfxXqK6uDmvh6x1We1uFdWbg17j4C8cSSPHBK5HQc15lSlODPnsVhYQV47n0WvHTmpeoziqGnXKXMCupyCM1odRXRF6WPmKkWp6jM09aQrSjinYkU0lOFFOwXGU2pSM0m2lYCOkqUim0WAjxRtqSlxSsNMhK0mz2qbFHQ0WHci2VGRVmmFaVhXK5BpM4qZhURWoaKTImNQNxVopxTDGKTQ+YqbN55qOW2BHAzVspimlio6VjOBtGZg3Vgjg5AzXMX2kneSF4ruZo97EmqsturLjFczjY6IzPM7vS1PVM/hXO6roRuItijGfSvV7nSt5JC1kXGmOD9zpWd1fQtya2PE/+ERaCYsykgnvU0nh1NmVXmvVJ9OLDBjrNbTFUkEVvOrO2jNU1Fanlr6DJ5oBY7afPbQ6bBvABIr0K706JI2f0rgtbhLFgvIp0qsr2Yk01c4nXNVluoGRVx9KwLa2lkYFsmuqitoZ7r7M2Nx7Vm38i2E5iQDivepNKPKj0MG4/Gy5p2yzy2cMaoazcOjrKTgbhWf8AbjJKBu5zVzWALnTkCnLDmrjBqXvGebqNak5QN46ms9pCC3QCtS223WmzMg+6Oorz2C4cR7DngYrq/DuotDZ3MT9HHeirGyuj4OFGXL7xNpCMS4Y5Ga0mlS3kAQg1NodrFNBJg8nNVrnTJIrrGCRmvNlLmkXGLizQ3vPaHauTXIara/MzPwa7CO5WytSowW9K5zU2W8Jkk+UntTo3Uz6nASsjuPgKoXxzEB/dNFO+BIVPH0Sqc8GivoKb90yxErzOBtpreEbLdwzHpW7YXAtx5tz8rjoDXEaaQiGcnlelaiXsl/1OdvSvMqwTJxaZtatq/wBoJY8Cs0ayYrIqjVl6pL5FqSTzXMf2qDFs3c5p0cO5K6PnJp+1SPTtDsYdYk/0lsKa5fxPo9pYalKsLZA6VseGbyVbUOhxxWZ4hmW5uXB5fvRFOE7H0UMLBQ9ozlpdRlgj2xCs6SaeRwzA81fe1ct04pjR9Fx0r1YcqPNrYtwdoFnSyDdRFzjBFdLrsyGaERnjArnrO0lYhkHSrkglkukjl5OcCuGqk53OtY51KHJc9O8JQmW0DAZr03SLRTGCRXEeDLKSDT8OOCK9K0yBtowK+SqyU6ziehQk1TVy9HZhscVpW9gNo4qzZ23yjIrTjhx2pRjZinO2pUt7NUbOK1UCbRSpCD2qVYBW0YNnO31BIwegqZYj6U+OPFWAOK3SMJMhUYpwGKk2jNBWtVAlDRT1puOacBWly72H9qMGgU8AU7WM27jcHFABzUoANBApiuRgGlwadxSiiwXG4oIzUuKMU7CuQbTQMirG3imlapIVxFNPzTMUtMVyTNGKaKeKYriYpDxT6aelMLkfBbB6VS1VXFowtxubFXSmelKqr0I5rKaUtg9pZniWveC73XLlvtEZCk1hyfBqARbtuT9K+iWhU87R+VRtGMY2j8qzgpRZ6NLFOPwnyjrXwxNjGzxxngeleW6hZ/Yrso3BBr7Z8UWkf9nyMUH3T2r5B8U2bz63KkY/jPSutT7n0mBxEqnxMisiLmIRjk1NL4auJiCsROfat7wr4ZnRlluVJU9K9Us9FilRBFHyPauOdbldkerXxdKEOVnhqeBtVkYeVbMR9K6DTfBVzBgXURXPqK92s9JuIgFWMflWivh57ggzxj8q5qlarNWTPEnjI/ZPL9H8H28LLPEu5vTFdvYeHftEgMkW0/SuzsNAt7dRhOK147WKPlFGaiEJv4jyq2Mk+piWejw2qAbR+VaiW0aqCoq4Ig3UUpjUDAFdShFI8+VZyKfl7+MVXntFkQh1BrTVADmhkyfas5JIcZNHl/irw1HeWEwSL5iD2rxm08GzWOomVozkNnGK+rp7JJFwFGD1rnr3w5byz5EY/KrfPb3Dsp4lw3PMNN8Nfb5455I8Y7Yr0XTNBjt41HlgfhWzY6RDaqAExWqsaBcAVz8sm9SauJ59TJXTYc5xUosol7VoGM54o8gnrWvKrWMfrCtYqLaxMMYFL9ijHarqw46CpfLGMGpVKTZLqWRmm0ix0qu+nRv/AA1rGEZ6U7yxjFbey0M1Uucre6LDLGV2A59q8+1rwmIp2mjj5HtXsxgJOcVXudOhmQrIgJrJwmtjqpV/Zu58x674V+2gybP3oPAxXX+DPCCxWiGSL5vpXpk/hWFp/MEY6+lbFhpcdsgAQAipaqvS50zxvOrIz9O0eOCNfkAP0rXS2XOMVeWNemKUxY5FbKm7HDKfVlF7OM9qp3Wlwyx42g1sFOelBUccUnSbIU7PQ841fwlHOTJ5fI7YrhNU8JmVj50O0DpxXv0saueQKy73SYblDuQVLpNao9CjjXDc+Z9Q8FQOrCJct6YrnJfh/qeCyWxI+lfS8/hhEfekf6VWksLlFKqgx9KUatWD30PShjlI+bIvCV1A4E8JXHtVm4hWzt9hGMCvatQ0rcS0sYz9K4PxBokc8LLbp84rd4lNnr0MZTtY8hvD5l0cHqa67w54Nl1QIdhIPtXN3OnTWepbZgcBq+jvhdawTW0XyAnFdrq2joznxmJaTkjmrP4SRSRAumD9K0rX4cXGl3CyW6E4Oele8x2sSxjag/KplgVxgqPyrilKUmfNTxcpatnO+GI7qG0VJkIIGOa6ZenNNSDyuAMU/vVwTuebUmpO46lxSAVIAMVsZXG4NAp2KMUBcSkzTsU3FAXEpCKXHNKelDAjpaCKM0hoKSiilYdw60EUAU+iwETLTCBUzCmEUmguRECmEVMRUZBzWbGQstRFaskVGRRa5aKxizUbQ81d200pWUoGikUWjXHSqM1upzxWuY+ajaFe4rJ01Ep1NTm57QHPy1kz2GT0rspYVI6VmzwdSBWKgzrb5locJq9mUsZCBzivNNUidLV3I5r2HXYyLKTA5rzbU7bztNdcfNzWcHaaKS9xniyX7weJt7cDmqOuXLTXLSJzUmrQNBrrIwwc02S0aRN2M19VCy5WeesW6VNx6mBHM6SlmrTivHmXYvNRpao07JIOlOW3+yy704FdcnFnLQx7b5ZvQ1bC1jdsy8VoXHlWygQt1qraTwOoVfvGr6WYeVPM6E151ZtPU9idCFWnzQLWh6q9q4QngmumudSiZAxxnFcJrbxabcoIzirFrffakGTkVi6La50eDOynyG7JMsxLZrLvJItpDNg0y6eSG3LocCsp5xNbb3PzVVONtT2sFFo9a+BKx/8ACexMrZ4NFQfAFgfHcWf7por2aa90jEfGeJ/apYlMang10WgI7Qu2K5Ygk8133hWBW06RiMkCvPxL5YXR6WIpKRk+IIG+wM+O1cFpsQuL0Iema9U8RQZ0R2A7GvLtMPl3W8DnNbZfLmoyZ81iOWnVTaO7jvFsrEQwH95TYbeSTNzdD79LpGkz6jOpAODXT6lpwtbCOE/eXrXPUmk7E4nEyqP3HZHKizEsjbB8uKoQWLTXe3bwDW5OphhBTqTitW0s40t95XDMM5qY1HY86U0o6lOS1gsrVXUAHHNVNKt11bWIjGMgMM0+/jmRZFZshugrq/hnoEsknnOnfPSufE1uSk531O3CQ50j1XStLWG1iQL/AAiuz02zREAxVKwtfnjTHTiupgthGo4r5mhedTmPoeZQhyixQbRwKuRx0IOKlC+lejZXscs9QAx0qVQaETmrCoMVvGJHP0Gjgc07cKUrSY9qdjN6jhzTiKaOKXOapMSALUgSmqKlXNUhNjdtOC08Dmn49q0SMhoWhl4p2DQAarlAixTgKftpcCiwDKUdKdxR2p2FcUdKb3pwooFcbimkVJijFADQOKcKMU3oaAHGkoFOxRYYwccU4L3NKRSiiw20NbcelIfu+9PzUbcmhk+hg6/C81lImMgqa+drzw4x1x3eMnL8cV9PXVuZoiPauXi8MRSXbSSRg856VzyhJnp4fFezVjjfD/hqd4lEkfyduK72w8Pw2yghK2LOxjt0ChcYq5txxUxpa6irYmU3e5RFnEPugVOsWFwQKm2ijmtuRHJ7RkYUdKNg7VLt70lFkZttjQB0poRs5PSpRjNFOwLQiYD+HrSDI61JijFCS6lORGQV+hpPLTqetTEZ60bRSa7BzEWxD2ppVQamIGKYRSUSm9BNmRmlAoGacBzVcqMUtQAApGU9qkApSKdtDRu5CAaNhHJqUClIqFF31IIgfSmlNxyam24FNINW0ac2hHjtQI8c0/BzTqlREmMCDrSsvy8U/tQcVNmS22QhT3pjAVPTCtMSuRbRim4ypqbbSbalps2T7kAjV1xioTZJnDAVeVMc0pXNLkHztbGDdaJBcE5XrXJ6p4TWMPJFHzXpW0BaheBZgVIrKdG70OiniXFnzH4l8LB7ncY/mzzxXpPw3sGs1RduMCuw1LwzDcvu8sZ+lXNG0YWDA7cCnGElob1MXzqzNuJSBzVhfamKMDFSqMV1wSW55cnqJhm60mynk0ZqmtTPqIFxRS8005osAtFANOosAgoIpaKdgG45oIp1NNJoYwikxTuaXFKw7kXelIp22kIpDuIKdmmEYpR0oAXNBpeKMUdAIjTCKmK0wjvWbiWmREcVERzVnFMZRRsVcYooZacBzQRxSbC5CQKhdfSpj1phqF5lTZWZTVWZFIIrQIzULIDXPZsqEnE5jUrQS27qR1rhrvT0jLKw4r1WeBWUrjrXF61YmORmA4rhrPkZ20pc8Wj5p8eWKW+rPcRr3qDSEhltA03pXovjjQxPp8l0Eya83hb7OnlEYr3sFX9pRs9zwcdRcJ3KOoWSRXJlQfKelVLuLfAuwc10dwsclqhPJqpHaA8sOK6lNx3PMi7vQxo7CVFEkCk461owahhNspwy9K6rRYLVoJEkUEkcVzOuaa1pO8ij5W6VSkpOzPVwmJlSnaT0OS8SXU00+9jkCtvwjGbu36ZNc9qDeYxDCu88A2Ya23AcV0YuahhxQaq4lyRLrNpNDp74HGK4uOWTZsbpmvXvEtmBocj46CvIQOT9a48JNTiz6vDUtT2r4Ahf+E3iPfaaKX4AAf8ACcQ/7por2IOyPMxOk7HhbZLgV6n4MgV9EnJHOOteXAcjivX/AAJGG0G4+leVj37mh61UpeILfb4ekY9MGvLtDSCG+FxNH5kYblK9f8Swt/wjsoAzwa848N6GZW8+VwEDZwTUZbO1CR8jj/4h6H4dubeaQGC0MS+tRa0Xu76SFGwVq/ZX1rbW4toYhuxjcBVG4hdLr7R13msKtS8jlWxhW+n3Et0I5CSoNbuuolrp8ZhIBUc4rTnWKz04XRUBsVws+rveXDW7EkE4FXC+5jy8zsP0oy63qccABwrYNfRXhjRItLsowqDJUV5t8OPCZWaS7dOG5Fe36faM21fTivDx1ZTqckdj3MHT5EXbC1O4PXQxxgpVe3tPLUCryKVGKKVPlVzpqyGCPFTJGKULTuRXUo9TJSJAoFSACoQ1Sg1vFGTHFRTClSg0hp2Ah2mngCnbc0oXmmoiFVRUgFNAp4FaKJIdKcDTcUVWxI/ilpAaOtFwF4pMUhOKAaBBtpwFFNLYpiHUU3NOFAhRS0g6U4DNAxpprdKewpnWgBuDTgcU7bxUZ60AOzmlBpgFOFMQ4jNMI5pc0Giww7c80fIOi0LycUu2lYdxChJzmkIqQOCCKbjmlYdxmKMU7FFFhXExTCp3U6l7UhjMUuKdSUANIoopfekMSl4pKUUDDAppAp+KXFMkj2c0oXFOxRigLiYpcZoxTgKaQCAU7bS4padhXGEUhWnmkpWC4wrSYxUh6U0ikMZmkzTsU3FKwBSYpcUYosVcQLTttKBThRYLjdtAUZp4oAosK5G4yMU0LipSMmgjim0JSI8ZPIpxA24xSrxTuDSsVcjAp4oIoAqkSx1IetLRVkAKQjNBpKQBSilooAKXFAFLQAUm2lpc0wGbcUEYp/WmsKQxgPNKwBpvQ0pNJjGEUyn0mKkYgNPHSgCndKB3GMaj71KRTcUDIjnNNNTEc0wipYyOms2Ke3WoXrNlIQmoiaeelRmoQ3qFNYU4CjGeKz6lEL7Sp45rn9TtjLkEZFdGyY4qtNCG4IrGtT5lc6KUuU821PTYponglTcmDxXz94xtPsWov5K7FBr6g1e12sxArxrx34YkuIHnRST14rDC1vZVVFmeKh7RXPNfDTm/uZIZjkL0zWlqVlLbyny2yvtWMpOjMuPlcnmuw0iWO/t98+Pu55r3qrv7y2Pm3HknYx4GezdCz/erR1KJbq1SQruAHNZN1ulu229FPFa9lfIsBgkXOeM1jCpZnRLTU861qCIyExxbMV6H8N4k/stiVzXOeJLOPDPEQc+ldP8ADliuluhBzmt8bP8A2a5eAleudL4oiH/CPSkdMV4a+A5x617t4oU/8I1N9K8JYEOfrWWXO8WffYeJ7N8AP+R5h/3TRSfAD/keYf8AdNFe9HY8DFfxGeJqvavXvAqbdAuDntXkfO4YFeueBzjw/cfSvHxztA9yvGwa/fLHoMikZODXn2jLLfjyyxijLfeFdv4gtjLo8jE461xmiy5h+yY2An79Rl9nRkfF5lpUR6NpFhDFAsZYP/tGtK6sbe0i+0M4I64NcjFq32GERB92O9M1TXnudPWNWrGVN85xJ+6V9Z8Q/aGa1XhRxWdoOmf2nqsZTnDdq526lKyFi3LHFew/Cfw5LNL9pkQleoOK6K79lR5kXhlzTseweGtIWy0qEBcHFdXYw4OcVWhQRRJEo+6K1rIYXkV8tFc8+Y+ljFRRdjG7FThaSNRtzT8ivWprocdVigUGlzkUbTW8ldaGUWGBThTcYp2OM01ogY4GlBqPmnL1p3ETCnVGDUgqkwDPtShqQ80oWrTIY7NNNLRg5oYgBpc0dKQmgA60oFNzSg8UCHYpCM06kIpgIFp2KVadTsIaDinbqaabk0WAeeaTFHagU7DDmmkd6kpKAGCnUUtAhuKBxS0Ac0wAdc07NGKAKYrjcYOaXOadtzRjiiw0xuKMU7ijilYdyMijHFOK03knb2pWATFGKXBHXpS4GODU2GNK0mBTzyMUKo5pDTI8UAUvU0c9hQAtLjFKoBGSeaAATimK4AelGKd0OKaR6UEiEUq0D3oAwatDQpNNzjrTm5pg+c88YoEOpKXGBxSD5Tk1IAfekxSt8wyKcB8uTQMZSY9KeBuPNAGGpWHcjxRin4y1KRjGKAuRU4ZpxVRzmmg807CbHAU7bxQeO1OU5607E3GhMUU89aTFVYVyPFO24pcUuKmxVxlGKcRRigLjcUlPxRimAzFKABTsUlFgENKOnWijBosAUUuKNtFgEpMU7HFAFMAxSE04mmmkBGRzSYqQ0mKQxmKMU7FJSHcTFFKaMUrDF2jFMcelONRnrRYaGE0hpSKTFS0UNxUTrUppprNlEJFNxU22mNxUPQpDMU0inZpetKwJ6kZGRUbISvSrWzIpGAC0lqrFSdjn9Qs/NU8VzGoadHJbujKDx3rvJVV1Nc9ewAO1eTiKbjPmR3UUpQ1Pk3xppEtvr877SI88VSt75vJjgjYrg4OK9p+I/hsNpv2tE+ZgTnFeA2rmLUmibjaa9/B1PbUtT53G0+Spod0LKIxxncMsOas3NjFBaHDD5h19KwI9TJ2jPC1Nd6sJolhD9eM+lDotSucrl7hz2pKbfeVkMortfh9ciSzK7AOa4LU3a0DJ/rA3eu5+G8Zkts471WYK2FOjLV++udd4qT/inJj7V4O4+dvrXvPi5gmgSoT2rwiQDecetZ5b8B+g4fY9h+AP/I8w/wC6aKX4Bj/iuIf900V9DHY+fxX8Rni3AGK9a8CIf7BuG7YryQDJFev+BnA8PXI9q8bMf4Z7uKdiTWYhJochx2NeSz6h9hiZUOGzXsuopnw7Iw9DXgusACZznnJp5PG8Hc+DzWX7xF0a00sY3N81bURaWwRwSSa4OEEyA16Xolp5uloWHGK9DEU4w1OWlrA58Wb3l5HHg/fH86+wPAulJp3huF1QAmMdq+ZNGtDJryoF4Divr7QYkj8PQIePkArwcfWbhyHbg4WlcqW9y73bg9Aa6O1O5RisyCwQTO471q28flivKw8dD25yLqttXFOBzUOSWGKnUV6aWhytXHqKlFRjinCqhLUzasOIzRjinClxmtOXqSRYoqTbSFaLANB5qTNMxThTsA8daeGpgPFICc0yWSmkzQKXFUSFJilpQaYhNtLinilxTAZS0uKQ0WEL0optJzTELQBSiloGJRigUtABRRQOtAXFoxS4oxQK42ilpDTGLTgaZThTFYeKKaGpc00FhDSU7NIadhBnimkUo70UrDuMxS07FIRn2qWh3GmjtTsYpMcVA7jQOOKAKUDA4paLBcQU7FJS59qdhXD6UGjOetHPpQITFFLRRcoTvSYpePSincBMUYpaX9aAGgYHpS9uaX8KXB60ANpMU+kpANxRTvrRRYCNgDSY24x0qQgHrSlRtFMBobNOUYpoAFLk5pomw/NJmikpiFzS02loABS0lOFOwCCg0tIetFh3ENJS5pKLDClFAozRYQtFFJmiwx3ajFIDS0hDGpnentTMUAL1pKcBRikMbSEU+m4oGNJxTd1PIzRspWAYTmkxTiuKQmkUhp4ppp3U0EcVLKRCeKbmnPUOTWbLHFqaRmlxTgBUPUZGEpwWnUhNHQSAnC1C5yKkY8VCam1inqVpiVUmubup2NwVNdSyeYMVh3lh85YCuLENNHVRnyqxieI7QahoJjK52qa+SfEVmdP1+YKMfMa+x58CwlQ/3TXyt49twNclOOr1eXVHGXL3OLGQ59Tn+Y7Vnz2zWFHqMnmyHd92uumsGbSt23+GvO5WeG7lRe5r6mklONjxKy5Yms+oNdAhzXrXw3PlaWz4rxe3jJ+ZuK9r+H/ljw9IWODXDmUP3Njoy2X7w1PGEyzaPKc9q8TPDH616z4lfdpsoByK8ncfOcetc+X/AAn6Nhl7tz2L4B/8jxD/ALpoo+Af/I8Rf7por3o7HzuL/is8VGcivXfBCk+Hrk+1eSJivYvAgB8O3Ix2rxsbrA9jGaMvXp2+F5M+hrwLVCHum/3jXvmrny/C0v0NfP8AdYadif7xrTKXaDR8Hm3xpla2jLTqMcZr23w3pgfQImx2rxuzH+kr9a+hPDEP/FLwkd1roxsnojHCu9M5XSIBD4kAx/GK+p9HTdo0B/2RXy6kq2/iPLf89B/Ovp/QpDLoluUPGwV8zirt6nqYZo2IVXtVpEXHFU0YDp171aSVazovQ9Fq5PsA5p4GajEgJFTBgeldqkYt2AA1IopAaTPNWo31Mm7ktKKjBpwbmt76WJsSYpCKXNFFwuM20hBFSU05JpibEU5FPxSKtPAoFcQUtAGDS4FUiRBzTsUqinkUxDKcDTcYpRQIdkU0mjFJTAKBR2pO9Ah+Ka1KGoxmgYi9KdRilApiG04Uu2gCiwB+NH40v0ox+NACUmKdSUDExRjilooGhM0oNFGKaExaD3ooqiQGQKTPvS/jR+FMA9qKO/FFDEJSGl+lFYlCEYHFICTS0U0NDc80uaO9LimJhzj3pf5UlLSYkIc4pM0tHeszQOg603d6CnUdKYDAxJxTzx05o/ClH5VQAuSKXvRRVCEY45xTc9z+VOopCEByfSlbjHej9aM0DQnU0Y60tGOKYxhHFKh4pe9FMQ40lLSUECUUtHPpQMTODTqSlpgFBopcUwGn1pByM06lxkcU7BYaKMUuNp5opEhSUUlAxaXNNoxSGKabinYoxSEJRS4prcUigpKbnmkzQMdkUZpo60uKm4wNRtTjxTc0rjGcg0c0EUVLZSImFIFzTmpUqWUMIxTc1KcdKYVFTYBtGKXFHelYdhhFIQMc0O2DxUbMSKmTsikwAAOaqXIGDmrG44xVS5b5TXm1lfU2ijGu1BhmPsa+Y/H0QfWHC9d9fT14VW0lJ9DXzN4zkjl111Trv/rTwd1NMzryUVYWe1xofA/gryK+gC38hxzmvdJ4gmg8j+CvF9UUfb5TjvX0mEk+ax4OI96NyonCV614Bk3eH5FJ5ryaNSRgV674At8aM5IozSVqQ8r/AI1i9rlv/wASSZiO1eTOoDH617R4hTGgTY9K8WlOHb61xYB+6fp2Gfu2PYPgKB/wm8X+6aKT4CEf8JvF/umivoobHzeL/is8VSvY/AIJ0G4HtXjicMB717d8O4w2hT/SvFxukD2sSr6kviGMr4UlPsa+epSN7k/3jX0l4qVV8JzfQ182ycu/+8a0ynWmz8/zb4yey2tMoHXNfQnhlHHhaE/7NfPVgpN0gHrX0d4Yib/hE4c/3a0xfxJGGG0ps861Nmj1xmz0fNe9+AfFkFzYJbtIMqoHJr5/1xtmtSj3Na3hSa9+2oLdyBnnFeTi6a9m2b4ar+9UT6h+3K7/ALthV+2YuK4ewhupLe3O45713WnQMsa7q8mg7n0Mi6gI5qZWxThH+VOKDNegkc8hVbNOpFWn4rZGQopcU2niqTEKDinDmm4py8VQDwM04LSA0u7FUSx+2kIoDUuaokbjmlxS5FGaoQo4pSabmigBpNOFBFGKBC02ikxTAWjGaTvTweKQDMGnLTsUlMBaeMUynDimhMcRSY60UUxBRil6UVSQXEIo/ClpKdihPeijmiiwgxRRRSsFxecUfWij60AFFFJ+tAWFopO/WloEJ24pMmlyKTIosMPpRS0mRnFKwIMcUcelKeKM1I7CUUf5zSZB609xCk0ZpuRSg+lS0Ugooz6mgkL1osMKXI7dKTqM0U7AGaM+ppKTPoaYh1GabQSBjPegQ/60v4UwU8fnSFcMe1LjiiigLiY4oxS80U0K4cfSkxjtTs0fpVWAbijHtS0oosAlA/KnfhRTsMSkp1J+FOwxKRT6UHikBxzSAc3qaSkJyKWkQwpDS0UDEoFLRigbFoNJ0oqRCUw08ikIpMZFijBp9BpFIYKdSYpKTGNamZzTzzTcYpDEpDTqGFSUiEjmlAp2KXGKkZGQc0hpxNMpDQ0nBpjSAVIQKiZO9SUNPzc01+FpxGAaaVJWs5MpIpyziMEmsC712CGUq7Vt3sJMTY9K8p8QR3AuJNpIrhqHQkWvFvi+3stM3LIPnBHBr571C+a91b7QDkM9XfEkuoG/lSaRmjB4BrCtSftMeem4V6WFopU+Y8PF1Wp8p6tLHu8Pgt/crxXVIv8AiYTDtmvcrhSfDowP4BXiWqHGoy/Wu/D/ABnJW/h3KUEYFeveBB/xJXFeU24DCvXfAsR/sdsCozX+EPK3+9NLxDGR4dmYjtXh03MjY9a998Sx48LTnHavAJT87fWuTLvhP07DfCew/AMf8VxF/umij4Bn/iuIv900V9LDY+cxf8Vnig5kBFe3/DuQJoU49q8TRcnNez+AEP8Awj9w3oK8LHv3D3quzNXxWd/hWXB7GvnXyjufP9419BeImJ8KSk+hrwIsCG/3jV5Q/wB2z88zb+IS6eoW7TI719H+HVB8JQEcfLXznZDNwn1r6M8OqR4Og/3avGP30YUP4bPK/EGBrMvGTmu++GejNPMZJF461xGqRb9eYHu/9a998FabHZ6dFIFA3KDXnYqonTaNcJTftkzsLSzWJUXHSugtlworLgO8jFasIIArzMPE+jmXVXK9aQcGkU8U4V6SRyseOlKaQGnYyK2S0E0IBml24NOxQamxAlLmkIoFMBwPNKetNFLVEsAeaeDxUYp4NUTYdnmlzTO9KOtUA4A5p4FIKM0CHZxSZzSUtADSKBS0tMVhAM0uKcBS4oAbSYp9NoAXilqOlzTEyQUtMBp3amICaUHjFNoFVcTHDNIVNKKXtVXLvoRlT2pRTqbSuJBgUD3oopCerF4PSlxhabnFGaQ0GBj3o2jFFIW7UhsXAx0pfbpSf1o+tMkMAUmB6UtH1pgIckYpQAF96KPamCEGduD1pe2KKO1S0O4n4Uh9+KdgdqTFC0AT8KBjNLijApMaExQeevNLijFIYg9OtHalo7UwG8ZoOD7UuDSY/CmA0rkcHBpccc80uKXFITACnD60mKWgkcMYpoBz14opaLMYduKTHHPWlop2ZIucLgdaQGkzSU7jF5JoGKTNGaVwHr70pyaaKXNO4wxSj1opQKq47kTZzQRkcU8ikpMTI8HGM04dKDSUhDqKOtKBQAgpaKWhgNNJmhutA60gHUjUdqKQxmDmkxUhqNutIoSkoJoApAGM008U48U1jUjQwUvFNpKTKQ7gUxnGKD0qNhUlBmmk0tGKljQzJozQRUZNZlDmI6YpMjbUZbmlLYFZyLiQTkbTkVxGt2CSM7hetdtNyDXParhYyTXFV0VzqgrngfjnSRbQ+fs+93rzO3YC6j4/jFfQXjqyW/0JAi5Kg9K8BEBg1QRtxh69HB1L0bHh46l+9uezKEk8NdP+Wf8ASvBtZXbqkw969yQtH4ePHBSvEtYTOpSn3rrw0veOWuv3RTtNwIr2vwAQ2kFcV4vC6otez/DkiXRmb0q80/gmWWfxTb8XAL4WnHtXztKDvJ96+iPGA/4pqf6V89SL8zfWuXL9In6fhdYnrvwDP/FcRf7pop3wEX/iuIv900V9JDY+exf8VnjSELivafh+4/4Ry5+leKH7wr2bwCP+KcuT7V4eOXuHuVnYv+IMN4Tl+hrwAqBv5/iNe968f+KUlx6GvAWY72/3jTyj+Gz8+zhfvEWrFsXSfWvorQ5wvgy3/wB2vnCzbF0n1r6F0Qb/AAdb4P8ADW2NjqY4f+GcXMnn64SOfnr37QHxpcCdMKK8P0uDzfELLjPzV7RpZMMMSmvmcRU97lPawVFOPMdzpyZGTWwgArL07/UqfWtRa0oHZVJc9KcDTO9KTXZzHGPDVIpzUANTIa2iymSU4HimjmnVSMRcUYoopgJxRRSgUwG4paUjilApXARRUgFAXFGatCHCkNITTc0xDxTqjBp4NAhcUoFKKM0wFHFLmm5pKBDiaYTS5oxQA2loxRQJi07NNFLTEJSilozTuOzsAp1NzQDTuJXsLRRmkouJXsLSUtIaBxTYhpuacetJihgk7hnmlIAGe9Npe2aROtxaKOMUNgrgU0W1ZBmlpqgg807AzxQIPrS0lOpjEpaKQjJB/OrsSwooZsCkHTINSxIOKWm59aXJHOc1JpYKKCfQUZ4560hBScUA5pRQMTFH6Uc78fw0rdeKYCYo7+9BPej8aQ2g/GiikppkC5pRSYpafMgSYuaTNFIaXMHKxabRRSHZhSgUlKKQrMWlFJRVJBZjhTs4FMzS54qhBmikooYxppBTiKTFIBwFO4poNLuoQC0hozSGmAh5pMUtFIBDSZxS0hFSMaWxSA5NIwpBSKHEcUnSnZyKTGaQEbHmkzTitNpDFxTaXNJUlIa1MY0800ikUMxSFsU/FRsKzY0NJzTCuadRUFEJHNG2nN1ppOKljRC6ZBrA1iEvCRXRk8VkakhaM4Ga4q691nVTepxFzaiS1ljfkAGvANetBD4hbHH7z+tfRblcXCtwQK8B8U5XX3wOPM/rU4KbXunNjI3dz0F/LPhocjPl/wBK8K1bB1KYD1r2iZiPDowf4BXimok/2hMT617mFXvnh15e5YzJAQa9o+GL7dDfNeMS5PNeufDmYJoUmTWmafwicrV6x1Pi2UN4fmHtXgcoG9vrXtXiafzNCmwe1eLNyx+tcuA+E/UMIvdPXPgMMeN4v900U74Dj/itov8AdNFfSQ+E+dxn8VnixHzCvZ/AAQeGrkn0rxjuM+tey+BFLeGbrHpXg4/SB7eJLOvvH/wikwHoa8CIzuI/vGvctejceFpeOxrw5c4cf7RrXKP4bPz3NtahJaJuuF9c19FeH4wvgy3J/u188Wfy3S+ua+gdBmY+EYQem2rxr99Iww3wGN4dxJ4pdR6167ZfNsB7GvH/AApubxdJtGeTXs2mxlmGR3r5TE6V7H0+EVqR2mnnEC+1aSPis+zTbCKtjIrqgKepZzxSBjmmKeKcDzXSjnaJh0p4pimpAea1RLJFJNSiolqTNaozaHdKTNNzQKoQ8U4CmqakGKYxhoBp5plFhXFyaTrRS4oC4mKMUtLQITFKOKMUtMQ4GjNNoqiRScU0MTS9qKBDhzT8UwU4GgYtIelGaM0AGaKTNJnmgBaWlopgNpRSUDNMQ6gigUGgQUvakApaY07CUmKWikAmKMDGKM0ZoEIRxigDFOpMUDuGcjFKBxQB60vHagYUuaT6UUxoWimgE9acMgVSbJkhDnpSYCjJpcfNnNDfMK0k9CFuAGRSAfMc0vOMZpawWppcQgg5FJxnnrSnJ74puOcmqaFfUMY60mN3SnE560Dg5AqIptjv1DkDaaQYFKck5Jo4qpeQkwIzzTTyMGnbWP3adlAME81NhuQwDigcZpwwp+bpQ20/doRI2loxRV2LTCm06m1DRIuKQinUhpjGin02nUwCiilxTASlFGKOlITCjNJmikIKTNLikxTAM0CnYpKYCg0lJzS0AIKXtSU7NIBvegnFKabSGNPJpuzmpAKXIFIZGBjrTqCRSZpDGnNMNSEimE0hoYRxTTxT+1NPNSMbS0oFFJlDDTCM1KRUZ61mNEZHpUZNSnpUR61LLQ0k00gkU/FLjioZaKzZFVZ1LIc1ekWq0oAQ1hUV0aRepwWoqsc056EivDvFkJGqb1HVxXumtQuZpCo4NeN+MYWimRiP4xXHQ0qKw8Qv3TZ0U0O3w2rH/nmP5V4bqxH9oTfWvdL1mHhpM/8APMfyrwfVmX+0Zue9fRYX4z5ut/DKDN+7NemeA3/4kMuOteWyyAIQDXq/wziE2lsp6ZrTNP4I8p/jmnrWf7AmLeleTOeT9a9u8WWiQ6BMR6V4cx6/WuPA/CfqGFeh7B8Bz/xW0X+6aKT4Df8AI7Rf7por6Sn8J85jP4rPFmPPFe0/DzJ8N3WfSvFN1e3fDll/4Rq647V4eYfAeziWS+IVA8KzfQ14ATtdv9419A+IyD4Xmx6Gvn5seY2efmNVlP8ADZ+f5r/ELNkN1yh969/0UA+EYFXqFrwSxH+kKR0zXvujME8JQED+GjGv30Z4Ze4ZngiLPi+TcPWvZtPAEmB615F4FdP+EslJGetetaUS1y3pur5TEv8A2g+mwv8ABOwt2xGKtryKpwj5BVpOld0CJEwwBS9aYATUijFdKMGOBIqVTmoe9SoatEsnFOzTAaQtzWiZDJc04CogakzVXEPpQ1QliKVTVokn7UYpgbil3UyGmOxSUoOaKAWgmaUU2jNIY/NFNzRTQh1FFFUAUUUuKoQlPFNxTwKAF7U006jGaYDKXFO24pKBADS0YpQKdguJijGKWjNFhDaM0GkpgPHSikooADRS0UANpKdikIoABS0gp2OKAEoAwMUtFIYtGD0FANKDSGIAcCilpM00Jh3oo7daTPpVskXFFFHOetSO4Uneij8aACiiimtACiikoYDgccimnbnJHNLnimsMjGaCbBnceaflcUw44pSQQMVLNUtBaSjtSGgzbFpDQOtLQy0JmkpTRikAlANKRxTaAH0ZpmaUGi4D6D0pAaWmIaaBT8UmKdhAOKdjvTaXPaiwAaTrS9aSmAYFGKM0tJgNNNJpzUw0mAA0tJjikJwKkocaYxpC1JnNIaAZpOaeKaeaQDcmilxRSYwwAKYacWpuaRQhpuaU9KaaQw3U0mlqNjxUFCE00jNJmgGoZSDHFNzinE8VCzVmyhzHNV5F3Kak3cVBK5CnFZT2NI7nJa+PKUn1rxbx6+FiP+2K9m8Qh2jBNeM/EBcQQ+u8V59B/v0jTEfwmbWoHPhdCP8AnmP5V8/6tu/tGXPrXvt8rf8ACLR8/wDLIfyrwLVs/b5snvX02G+M+ar/AMMznGRXsfwxBXSGYV40clSc17N8Lju0hlNaZt/u9xZX/GOj8XyM3h+bPpXhDHk/WvePGS7dAmA9K8Efgn61x4DWB+mYV6HsvwFOfG0X+6aKZ8Az/wAVtF/umivoqfwngYv+KzxVOete3fDtf+KbuseleHgkGvcPh4+PDN19K8PMPgPZxBZ8RD/ik5j3wa+f1Uu7D/aNe+eIXLeFZh7GvBBlWb/eNXlP8NnwWafxC/ZKVnXPrXvmk7f+EOg4/hrwbT3H2hM+te+6dtPgy3C9dtTjf4iMsO/cMvwKu7xZIB717NpcYjmJPrXingVjH4ukJ9TXt1gDI2R618ril/tJ9HhX+6OpgUMgxUoBBqK2UrGKnCljXfTJkSDpSjNKqECnha60jAAhNSKuKXjFJnmqQh+cUpUmmgc1J2AqibXBODzTwQx4o2jGScVDLdwRqcMOKpBYmYUBl6Vh3WviL5VjzWWfEswJxbk1qkFjtOMZoHNcbH4onVhutzitW118XGA0eygqxvgYPWh+nFVkmjlX5ZBmpQvH3s0GckOxxmkD84oJ4oUgnkUibA2RQDSMuO9KtBNh4pabS1QDhS5pB0oqiR4p4AqIU8GncB+KSikNMkKKKXFAAKCOaKWncBKbnJp4xSECi4BtpCuKX8aQ/WkAmKKQj3pBxQMfS5pmc0op3EL1opM0Z9qLgLRSZ9qWi4B2oJophNK4x2aUNTVBPPpSLlulN6DH5ozTcMDil5poli0Z96D0pBknimxC0Dmk5zS4NIBeaQ0uD3pDxSYxM0ZpO/NGDQSnrYWj8aTBpcEUi3oO60EU0HnmpMDFWZqQwjijoKCc9qXqKhmyeg3NFJS5poyaDHNLTeaXNJs0QppM0nNH4UrgKaSkOfSikAuKNtN59aOfWgB4BzS9KYM04GqQh1FA6UZqxCiikzRSuAUUUUXAQ0ZpDTTQ2A+kxSA0uakY0mmGnMaYTSGJSikpRSGOpjHmnU0ikMbmmFqk20wipGIDmilAxRmkxiGmGpDzUbCkMQ0wg085qM1JYhWkIxQScUzcc1DGgOajIqQnioiazZQ0ioZRlTipyOKhlO1DWNTYuO5yetOpDKe1eH/EGQnyxngOK9u1bDGQmvB/Hkm65Vf9sVwYdfv0aV3+7Z0F5cg+GUX/AKZj+VeE6qC1/KfevcJ1H/COKT/zzH8q8M1dj/aEuD3r6bDL94fOYj+GZ7napFe0/CxN2iO3evE2bIwa9w+FKZ0N+a0zb/dxZYv3pueMFP8AYU2fSvB5ByfrXvvjFNugzc9q8Ff7x+tcWX/AfpeFWh658BB/xXEX+6aKd8Bf+R4i/wB00V9HT+E+fxf8Vniark17V8P1P/CN3I9q8XjxuFe4fDxA3h25z6V4WYP3D264a6uPCsufQ14K5AZsf3jX0B4oUR+Fpvoa+eS/zNn+8a0yj+Gz4HNdKhesnxcp9a960SUyeFIFznC14DZfNOv1r33wumfDsQP92qxq99HNQfuaFTwn+58Tsx45r3fTNqxK3rXhGnyLBr5OcfNXtulyA2kRB6ivlMTF+3ufQ4V/u7HXW5DIKsKMGqVo52DirynNdtNDkx4anA0mMUuK7EjEeBkUhU05etP6nFUBEGxSvOqr83GKJcRoWPFc5eag11ObeM/d9KqxUUWb/WHU+XEpOeOKbbabc3S+Y0hGecVb0/TECiSQZPvWvFtjBVRVpDaMmPRFJ+fmra6Tax8GIGr+cUZrQybKLaTasOIgKpT6JwTF8tboyeacRkYpE85x8kF3YfvN7MPStOw1YSgJJ8p9615YlkXaVBrB1DTGiBliHPtSKTudEpUoGBzSA7jwMVz+mahIH8mTt61vbsqCO9JhYOSaeOtJt706ghhS0ClpkiilxSUoNMQlLmilpiHZpRUfenA1RI+ikBozzzTAdSHpTTSjpQA72o+lJnnOaXGeaAENIRS/U0mRQMQj8aOaXikyPWgA5zR+lLx9aKQgGaOaU5C8CgEkcigBOfSkpfem+xpgNV8sy+lI5xTgoBJHemMAQc0hkfnkHA5o+046ClVE6EU/y48daUtQ2IxcEDpmnC4z2pyxL2o2qp6Zqlohbu4edntimmUjpT8K3GMCkMKrzmou0xyV3cZ9pI/hpyTHkmnBVprIvaqvYEtQ+0nOMULNwSRTeB2o69RRe7HJdhfPBOMU1rgrxil8pM5zQwBGKObWxEVrdiLOduTSiY9e1RkDGMU4YxjFJPUqWpIs2W6VMGyOKgVVHNSgj1qrk2JMmk/nTMnPTNO/WgdxfakpeemKKAEzRSk4FJkHpSGFH4UuBSc5osMTn1ox+NLxR+NFgEwaMmlBA70ZHrQA3PNOFHGOKBQtxDhSUvSkqxAOtLmk6c00mkA/NFMBp1IBDSUuaSgAxSHpS0hoKGE5pDS4pKkYlFIaSkMfmimCnA0hjjimGlNFIBhptSYpCKQxlGKUijNIoaRUZAzUhqM1IDCBUeOakphqGWhjdKjxTyaUDioZaG4qCcAoanc8Zqhcu2w4rCpsXE5fWFwkp9q+ffGMgfUNuejj+dfQepndbzZ64NfOPidw2uMuf4/61y4eL9omRXl7tmdReyFfDyjP8Arw3VmJv5cete3X6n+wB/uV4fqRIv5frX0mE1meFiPgKJHFe3fC2fy9EYV4pjcK9j+HDhNFcU811o2Kyz+IdN4vufM0OYe1eFyHDH617P4ncto0v0rxmQDefrXFgPhP0vCr3T1/4Cf8jvF/umij4CD/AIreL/dNFfR0/hPncZ/FZ4pGOQa9x+HjY8O3LegrxBOte0+AiV8MXX0rwcx+A9uroWfFMgfwtMc9jXzsScv/ALxr37X2LeFpvoa8DYbWb/eNbZP/AAmfn+cu9RFywOJl+tfQHhdnHhyE7eMV8/WIJuE+tfRXhlceE4Cf7tPGv3kYYRWptnJ3FwY9aLA4+evcvC8xuLGLcegFeAau4TVHZTyGzXpvgDxB5yiFm4HFeJiKNvfPSwta8uU9stXXaFBzir6jjNc7a3cYwVbk1uQSsyZNYUah6NWJZDsRginA46VHG+RzUnGa9Dm0MEPBp68c1EeKcXCxkn0px3C+pn6tdARbFbk1BpmlRL/pTNln7Vk+a93q7RHkA111vGqQrGO1bNaFSlZaEqgBcClRQMnNKQAKzL3UUtZ0jJA3UJGfM2aYbn2pdybsA5qncSv9hMkXLEcVl6RNeSAm4Ug5qiXG5tz3kVuw3tgVLDPHOu+NtwrMu7VbkbWPWp7SNbGDaTxQCpmjjPOKGjVwQRVA6taqcbxVebWoIzu3jFUh8ljO1WF7ScSRL1PNa9hcrLbIA2W7j0psjw31rvyDxWTpDtHqMqfwg8UF8p03NOoHIzS4oMZIBSilx7UYoM7hSc0tFAxBT6QUo60gYuKKF6mhq0QhNxHanY3Dd6UgAxRnHFK4haXFNFPFO4hcUnNLmigBAMmlwq9DmmqQrEmmsDnI6UXAO+DTtq+tHUCl296NxiYwcUtGfmwaKdhB0o56UZ9aM0rAIfakp36Un4UgG45pCKfj3oxRcCLZRtqTbzRg5pDGYxRinYPelxTuIbiinYOKTFKwxpHtSbetSY96Tb60wI9tG01LtFJtFFgbItpoCZqXaaNopWJuQ7B60oSpgB6UYHpTsO5HtwKcBinBefelxz1p2AaOaXml5FFFhB+FFH40UDCk75paTk8UWAUYY9cUjYHQ5ppGDxSjnrTHcOnNAwaF5JB6UYANAXHLtwc0inJIxig4PSnAAdOtAXAjAxQFAGSeaRmyaULnk0wHBVI5NIwwMLzTS3zYFPGAeaBEZyeKbtweaeeGyOlNJ5pAKMUhNJzRipGg3dqKMUE0ikBNNzTSaQDNIB1IKMUtABikNLmkNAxppMc0poAqRiiikNABNMQv40cUYooAaRTCOakINRkGpGJTDTzUZqGUhpqMipaYetZmgzbnmhjhcAZpx+7TB71MmUiMqdmSKzruXahGK05XwmK5/U7gRRszHtXHV2Oino7nMeI9QisLF5ZXC7wa+btWuBd6+0itkGT+telfEfWjNaCGJ/u+leQWzH7UjN13CurCw/d3PIxtT96es3sGfDgJH/LOvCNWQDUJR7173NMJfD4U9krwfXiF1GTHrXo4L47HJinekZRO2vW/h22dIc14+xJr2L4cx50KQ1tmmlIWU/xToPES7tDmPtXjEv32+te2eIEI8OTH2rxKU/O31rjwGsT9Lw2x7B8BP+R4i/3TRR8A/wDkeIf900V70XofO4t/vWeLp/WvaPAZz4Xu/pXioPPFezeAcnw3demK8bHq8D28SS60ufCkxPoa8IKZZs/3jXvmtrjwpN6YNeFAAs3+8a0yrSkz8+zX+IiWxQC4X619D6CB/wAIdb467a+f7JR9oT619CeHwreEbcL121GL1miMO/3TPMtXLjVJM9M10fgeK7F1ugztzzWff2gm1cqR1bFev+FvDsVlYpKqAFlzXFi5r2TRrgoP2yZu6fcKixhid/euxspy8Ywa5m00stKW210tlA0QAxXjUEz6KsaKgAZPWpgeKjC5FPAxXpxWhyDxzVe+cx2xIqx0Gao6k3+imtYsi2pQ0y0C3pnx1rpuAMr1NYemsGxVy+v0sVUucbq6Oho4uxpAqB85rNvdOtLmZZZfvL05rM1LVWjtxIjdelczea7epjJbnpTEos7p7uC2jEZI44FU5tYtrbhiAa4OC+v7q6R3DbAea2rmxk1K4R7cEpgZpmqiasutKyGZD0qrceJIpbUx7vnq3b6Jth8p161F/wAIxH9pDEDFDIdkZ/km4sFli3eaaji029nws2cZrsrXSooIwoHStBbWJR0FNGfMjKsLQ29ptYHpWeHFvfMydWNdKyqUK4rmdTAiuUK9zQPmOogJaJWb0qcVUtHJt0z6VZDCgxkPpDRkUhOKDKwUU3NOzmgYopabS5oAM4NOGCOabgdcc06gAANKCO4o/CiqEHXpRzS8Uc0yRM0ZpcmjP50wEKhutO7AGko4oARxyMU4AjGaTr0ooGKwJOc4NBopCeaYhpJBpQSTil/Cl/CkIDxyeKQcjjmg5PXpS7doyOlSAgPPSj9acR6UmMDIpWYxM9ulIeOgzSjDZ9aUA4oAbnvjilBzSrjpTTweKBi856U0nHUYp2cUYDdaYwAyM0inJI6Yo6dKX6jNMQhJ6AZpcntzRRQSxAST0pTx3oopEiA54NHPpmlo6Uygy3pSjOORigUuMdqYxAc8dKQnHTmnfrSfjTENBJ9qCSPel/CikAdRmkGQKWj6HNAxhzmjGeppaAKAHDG3pzTce9OxRj2oATjsMUEd1pcfjRz3oAABjnrSgnoT+FHNHrTQCEAHI4NIck5NLRVAJ29qMCiipAAKWkBpc1DGhpNNNONNpDGYpQKUikoGONNxS5opANpKWkoAB70uaAM0hFIdwpRxSCnUxATSZoxRxQAhNMJpzCmHFSyhjVHUjDNR4NQ0UhKjY+lSmomBzWbNUNDEDmk3CmtmkJGKykUivdTKik+1ed+I9YJDxK1d7cR7wc1wWvaSS7SBetcdR6HQkeEeKJZ3upCScVycLFrlB/tCvX/E/h/fYCSNPm715NJAbe/CEYIcV34WadPlPDxcH7S56ljPh87euyvDNbBOpS59a96ZBH4cye8f9K8H1o7tSm+tejg9Klznrr90YzGvaPhsf+JBIK8Xf1r2n4Zru8PyN2rTNleiTlWlU6TxD/yLc/0rwybh2+te4+JGx4dmHtXhsx+c/WuHL/hP0vDvQ9i+Af8AyPEP+6aKb8Az/wAVxD/umivfjsfO4t/vWeMYwa9i8BMR4cufpXjqnIr2LwCu7w5dfSvHxvwHuYgua02fCco9jXhQPzsP9o17vrce3wjKfY14Hk+Y3+8arK/4bPgM3XvmnZ/69frXvWiy7PCcGD/DXz7ZyH7Sg969z01ni8IW7nOCtXiY2Zy4V+5YxId02uYzn56950ZiNOhU/wB0V4Hokol1/n+9X0Dp8eyxhPsK+axc3z2PewcFudNYRDbnHWtRYwKy7GUbAK1I3zRQSOuqOwQRStml/iBqQgEV6VtDnRGpOOar30e+2IxVorxSOm6Ig+lJFLcwNMuVF6Ye4qx4htJLuCNY+orHije11ppGyFJrsYSk0KuRmtkzSbaWhyMej3kqIsrEqO1ak+hQOsQZAcda3/lHAFOGGOSKpMwdRmXBotnEgAjAq1HFa2o2phaW/Z47ZnQ/dGa4SS91C7uC0bMFBxVpmkZX3OvvdYt7VSp5bsaoW2sGW43k/J6VRh0m5v4syElq07Lw9JCMMeKY5KJ0trMlwgdRwacwJfHao7WIQRCPHSpiaaOOWj0IpRtjJFczOv2q72jkqa6G8nWKFix6iuf0kmTUpmI4PSkNXOhhXbCq98VKKFXFPwKBMTOKM5oIoAoEhp608dKaeDThSTAXNLSUoNUxADmnCkyD04oFZp6gOGfWik6jIoAIzzWwx1J9aKac9qDNjs+tJu/Gk5x70c+tAhcn0oz600g4+U0Djqc0APz6UtN7UAHP3qpAPzS8/Wm8+maXn0qgF7YzRx60c9qPr+VAgxmnA5G30ppB7H8KACOtADm6cUxcqeaXHvSn3FAwO3+EU3Jpe/SkpDEIOc5pM80vsKaf1pDQ/gikzimAnOKUg1PMMdmj6UnSlpXAWiil9aCWJRRTfmzzSJHZH1pecU3+VL24poYvOKOaQZ7igdeRiqQwoyKQ7u1HbO6rAXPtSUh9hTfmz0p2AfzQB6Ug6dOaUA45OaTELil+lJS8elQAmKX9aTDZzu/Cl/GmAYFHFHPpmikwDmj8aT8KTPOKSYx1HFGDSd6oApppx496Q9KQEeaM04rSbaljQc0tAWlpDG0hpx6000AIKCaSg0DDvTgKaKdnFIA6UYoJzThigBmKSnNTeaYgJwKTPNBGaTFIBx5FRkU6kqSyLnNIRTyOaYTipZSGkYqF6mzxULnnNZtGpEVJ70FQBzSlqYxJ6VlJFIRlQjpWVqFtFJGQVFafQc1lalOI4jzXFW0R009WcZq9ij20qBeADXzxrVqya+ygcCT+tfSd3IGtpW9Qa8B8QbBrzED/AJaUsJUaOHGQXNc627Vl8OAZ/wCWf9K8F1bjUZvrXvepSbfDo/3K8B1Nt2ozE+tfQ4T4jy6/8IoOV2nivZPhs+3wzLivGJDxXtPwxUP4ekUitsx/gGOV/wAY2dfYt4cnJ9K8UlGXJ969z8TKkfh2dcdq8NkxvP1rhwGx+mYZaHsHwDH/ABW8P+6aKd8A/wDkeIv900V7sdj57Fr96zxVOmK9l+HvOgXK+orxdCciva/h0u7RZz7V5OPXuaHs4hmj4jXZ4QlHsa+fI8FmJ/vGvofxYP8AilJRjsa+dhld/wDvGllDTps+Fzb4y3aD/TE+tfQ8EKN8PbIgDO2vnq0ZRKh75r3vSLgy+DLaI9Ata4vc5MPFqBxmnS/ZtaB6fPX0PpsrS6RCwB+6K+bJ28nWQQc/vB/Ovpnw2Y5/D0PTOwV85i4faPZwVVX5WX9JmZ5WXPSunh6Cua0kLHdS5rpoiCvpWGHld2PRrLqWOooBpBnbQBXrI4x460p5+lKoyuKeAAMU1uJPUw9YtQIhIg5pdK1BWjWBj8y9a1ZYRIpB5BrmbqxlsLk3ERLBj09K0N1JNHWqwIqTcOgFZOnahHOgWQhGFayEEcc+9CTOeavsNkg3oVbkGoItMto14QZPtVz7tIM5zWiEk0NigSL7oxUufmxSZ+Yc1JkEdKoUrsDgUxmCgkmkklWMZY4FYOp6rtUrB85PGBTFGL6kOq3RuJBFGc89q09MsRFCsmOT1rO0qxaSX7RN/Fzg10e3y1AHSkXoLRTsDFNxQZNoOtFA4p3WgkjPWlpT1ozULcdhKUcUU6ruAufaigkccUlSgHUdqSlB96u4hetJilFOwadybDO3X8KTFOpCaLgoifjS0nFGffNFx8o78aWkH5UtUmKwvajj0pKMn1p3FYdkUZzTPrRn3pcwWH5oznpTM0tFwsP/AFoplKKLjsL+lFHFH4UXENpMU+koGNAw1K54pepprdKOVBcByKcBSDkU4Diiwriik9jS/hSUWAO1JS/XmilYBP50d6KM/hRYA5pf0ptLn15qgDPNHXvRRTuAmDRine1Ap3AaAaXHoMU4Cj60CEwfrRj0NLx9BQKQCc9KPqaXrSc9qkA4oo/Wk+lAwPSjb70HvSc09BBg+tHSg5oHvSGGc0tH4UYNIBCKMUtG7igYnajFITS5pDEIppFSU04oAjxSGnnFNxk0gEFOPSkXlsGhjg4xTsF1ewlLnFIPeopJookLSOFAqWUotk+c0hrCuPEFtEG8tw5HbNYdz41khJ/0bIoubrDzZ22cGgmuDt/H1q8gWfEf1NdHZeINNvQBHcqSe2aq1xyw04q7RrZ5pc01CrjcpyDTu+Kzl7u5gNNRuKkbik4xmktdhqSIcGo3FT5FNI3c1nJ23NVqV+/SggVMVAFRN61m9RkEq/IcVzGsbgh5rqXYCMk1zGsOHUqvJrir/CzppbmFLGRp8jHptNeAa2d3iJxn/lp/WvoHWZltNBBf5cg1876g3na+zg8F6nBwduY5cbJXsdprj7fD6Af3K8I1A5vpOO9e3+IH2aEg6/JXh96+b2TjvX0GEV5Hi1n+7KUmNpr2T4Ytt8PyN2FePTAbeOa9k+GQB8NSp3NbZo7UCcqa9uanie536NMPavGXGWP1r2PxJCY9Hl3elePSEbj9a4MB8J+o4de6evfAQf8AFcQ/7popfgIf+K3i/wB00V78VofN4v8Ais8SU8cCvbPhsG/sSckHGK8TGUcY5r3H4cyltAuBjtXj492pnr1zT8Wsv/CLS8/wmvm95MO4/wBo19CeLiF8MS884NfPXkSNG8oBI3GoyVfumz4XN/4iJrZ8TKc969y0O6DeFYFz/DXj9jpSywrKAd1eq6XavD4fh4OcV0Y2Sukc9J2pnL3zhNULk9GzXu/w61sX1mLfdnaMV4JqsDR3Du3Ars/htrH2C82F8bjXl1qXNTub4WVpn0RHb+XPvU9TW9ATgZ4rBsZ2kgjm7NW3DKsgGTXkUvckfQN8yLe/kCpBUQx2qQDFetTd3qcctHoPzinBqjFOqtmK1yUEVFLEkiEMM5o3VJHyxzVxYJnO3OlywS+bExx1wKsQanLGArqRj1rdYBhhhxVS4sI5gRgDNWO42LVYH4aRQfrVkaha45kX86wJ/Dse/cpbP1qrLoz9AW/OmK50zahaDnzl/Oq8usQquI3Vj7Gufj8PGU/Ozj8av2/hmKNg25vxNMLkV3qNzdDYinHqKn0zSH8wTzEt7Gtq3sYoVChQcVbC4+VRVEtjIoFUYxgVKxzxjpSsMjFKDtXFBm2MApcUZ5pw60EDcGkqSggUhohPWkp5HNJikWAp4ptOzTJuIaSnHmm0xXHDmnDrTM0deKBDz14NODcVGDjinA8VVinGwtNNKaQ0AmNYbh1xTgMCkpRSsAoyOnNO49eaQc0uePWqRImDQoKtmj8KM+1AgIBbOaTAzQTRSGJjnrxTvwpOBS5pgKBg5HNOBP1puTS555pCEwSeeKdSZ4oz70wFHSjAJ5NJmjNUAhyDx0pMHNLmigloMDFPB+XGKbS5/CgEGCKCG7HijNHNAwx69aTnPpS9qSgA7803b8+7NOooAaw3e1LxtxRz0paAAUcnpRRQADOOBmgFs9KXNGfxoQC8+maB1pM0bqq4CnOeKOtJuHpRuz3pCFNJxSZ54pee4qQG89xRz607nrRgikMQgntSEmlI/GkxTsAZpaSlpgKBS03NLmkUBplOJpp6UgEopDRk0WAdSGjNJmglSXUQjNJnHFIzEDNY2o67bWoKeYPMHapNVCU5WRtMAq7uaqyXsMefMcDHrXnes+ONQs42YD93615tqnxPuJpTE8uB04NWkerTy2cldnv1xr1kqnZMpI7A15v4q8c+S7Q7toPGa8vl8ZwW8ZnS5Jc8kbq848TeOLjU5T8/A9K0jTcjto4NU3eoexL4qhg3TPdBu+N1ZWo/Em2ZTGNv514FLq9xJkeY/PvUPmyP8xZvzrX6v3PUTobRR6jfeKmvJD5c2zPoal0nxzdaRdq32guAfWvKPtDofvGnLdOxByaao2G3RkuWSPsLwz8U4ry1jWZgvuTXc2njLTJcFrqMZ/2q+LNH1QKFSSQqPrXa2strLGGjun3deHrCrRbOKeCpSfuo+u7TVbS9/wBTIr/Q5q03PSvlrRfHOo6DcqiMxTOMk5r3jwn4si120DGQGQDkVzR0PKxOCdPVHW7fWkLbeKYJC5x2obA4BrNrmOH4QPNRMABT92BUMjd6wlo7Ep3ZXlBbIrmp0/0xg3St+6uRDGSDzXPzu0heT2rzsTPWyO2KtG5wnxM1UQaNFDGcEeleGC4JnSQnkuK7f4gax9ovpLPdnyz0rzwiRigUZwwr1MJT/c6nhYmrzVDvdfuw2hoBz8leL3b/AOlScc5r1a7R5tOSMg5K155q+mGzm3uCN3SvRwckpWOaqrwMLcQvIr2f4ZHbobue1ePPFI6llXivW/hy5GhSKaebP9zoGVxtXNvxZIJNIlxxxXjD/eP1r2PxJtOjS5PavHJBhjj1rjy74T9Ow/wnr/wD/wCR4i/3TRR8A/8AkeIf900V9DDY+bxb/es8VB7ivaPh2zjw/ctjoK8ZwM8V7J4DkMXhu6J6YrxsbrA9quhPFk8smgSqB2NeV+G1tri6+x3p2IScmvSNeu1fSJADxzXE6TZWt1H+4H+k54pZY+Sk0fDZor1EdJpek2/9rCKNswetdjOFhiNvFyqCuc01GtAEf/WVrwz75HVzyRWVefNK5xQ0icfrTNcymJFyc1Hp0r6bfW75wMjNdPFozPeyTuPlwTXFavcmO8ZF/hatIWlHlFGXLqfU3hTWrbUdHijjkDOq8iupsxID8wxXzp8L9eaC6MUr8MQBk19GWlwjxo2eoFfPV4uFY+ioTUqNzVjD8HHFWcio4pFZPlp4xXbCWmhCWuoZpQaYaB1rpewLclAzTlBzxSLUg+Xkd6ImfUXJPXipPlC4BqInNAFWFxwBz0pxjX0oHApc81SFcaFGelTKF9aZSgc1RNx4U5yOlLyDwOacpwKUdapEtkal93Ipzc8CndKaOCTTJGkUoo60UgFzS5qMk0bjUjQ40lA5606mMTFLilFOFMQhFNxT8U3BoEJikIOKcDS5FADFzjkc08CmjO6nk57U0ybt7iNmo881ITjpVceYZiScL2FUMlBJp2fWmg+nFJHIWlaMnJHegCTmlob5uB2pNuOtOwCk+tNZjSgUyWVQpQfePSkMTcTTgfaoo87AH61IOntSELnFGaKaykg7flPrTEPBPrSgmkGdoB5pRnGR0pgOzSUCg9MUDD8aM+1IARzSE80FC5oBpMigGgVh1FGaTAJzTJHBqXNNzjilBxTAWjJ7UEkjimgHNADvwopaac0gHfWkoGO3Wg8daADj1opMUtAB/WjOKQgd/wAKQjOKkBSxphYinGmNjGMUAG89qNx71HGHU/M+4elOkZtpK9aYEgOakFQwvk/N1qbDHmmIdQefelZhjBpuO5NAhO1FLn2prGmNC0hpBk00k55pDFpc0ZGKBQMWmmnUEcUhkR607ilI9aacdqVxodkU3IpuaazBQT7VIoxu7mR4j1RdL01pyccV4Pd+KftGtyT3E22Hsc10vxR8VpHbSWKyYYZ71826rrs3ksivzmtoQufVZdh4unzs7fxf8QfNia0tyGUcZryu71W4nkLc81nyyzTyZJJJrVtbDZEJLkfKema6lTsdk8So6IrxR6hd/wCqDMO/NSPY2sZAnkw3cVbF+LTK23esydmuXLOeaqLszNRnW2JmsbE8pLmmm3jHCnio40wQo712Fh4ZnuNIa92HAGelFSskaQoezd5HHyWUeck1A0UKfdbJrWljAJDdjiqUlspORUxqpnY8OpK8Si3nA5XIFaWm6rNbSAFz+dVcMDtPSo2QZ+XrVuSehzKnKMjvbfU4ryH5mG4V0vg3xbc6NrAhDEpIwHWvJbS6eCTGa3rS5/023lB6HJrhqU7XLqwVSJ9vaNqS3thFIGyWUE1q4GM5ryr4ea2Lqyij35wAK9QVwV61wKXLc+SrwakBb5qgnkAGKex54qjdkhCR1rnqy0uKMDPvmLKRXKeJNch0nSnYuA2K6CeVijAnnFeG/ETVHkMlsH6GuSlD207hWnyQaOA1G7n1fXrq4T5gTVvRYknuzE4+ZecVgadefZbiQE8tXQ+HVZdRe4f7rV9A0oU7I+abvM6K3UzsVK8JxXOeJrP7Xe26hf3an5j6V1UDLCWx/FVS6ijeKQEZd/u1xUpuM7nVL4TgtfhsbFFjs33kjmuq8BSsmkOuME1zuo6Z9mR3vPvdRmt3wVIps22ngGunHS56BWX6VjoNfVm0OUtxxXj8pwT9a9n8Qf8AIuzH2rxaQgsfrRgPhP0PDy909i+AJ/4rmH6Gim/AH/keof8AdNFe7HY+cxX8Rnjo2gjPWvYPBG0+F7ov0xXj4wea9e8DkN4aul9q8bGaRPoMTsY+toraVIIveuN0OO6iuAbXPn54rstcYQadIT05rI8LahYNIM48zNLBJukz4fMFeoaUV5KsgFyf39S3l68ESSq3zHrV+/0xZozcxEZ9a5J5JZbtrZz9yspQ1PP2VjsrHXTJabC3zEYrm7zQZ5pZLl1yCc0kTiN1RTyCK6PU9Qii01VB+YrShdMl7HK6HeNpusRjdgKwzX0hoPiGK+tohG+SABXyneySrcNKgPPNeufCjUJJogJmzisMbR9z2h3YGreXIfRum3IMY3GtZWDDiuX01y+0jpXSRnKjFcGHd9z2K0eVXRLilC0LTxXfvoYJ6ABTs0mDRjmqSsQx1PUU0daeoqxDh0oxThTsVSJYwCnAc04LS7aolgDTgeabQDQIkpDSA0uc0xWExQRSig0DGEUmKkptFgG9KcDmkxS0wFpaSjNACnNICaC3agUgEagLmlKk0oBoAMY+lFLyDz0o7VYrDTmmVL0GKbj2oEMFOAwc4pGOByeKiMoB4NMVyyODwaKrCb0NKZh61XQLk+cGoHjVpRJ3FN8wZzupd+cc9agY45J+tPHSmgetPA46UgCgU7HtS9qYhoFL2x60tJ0qWyhcGjBphLZpQSOtIB/NNK0u6kpjuMIoAoOaM0ALSikpRTEw5oANPApcUANGRTi1BwBUe7JoAeMk04jikA4owaAFUAcmnHk5pAvHNKO9WmSNprMAcU9jhapyybRgdaAJ94zRuXGc1R8496DKcUrAXDIvamGQVSaViaUSkGgC5uFKDmqokJGSKesg9aBXLCr8+6rIY461SEpp4mIp3As7RnJ5oqv559qabgZ60XAs5pD9OaiDk8jpUmcjNFwEbPG2jtk0pUkcUbTjmkMTaCOKXkUYOOKT60ihwNLUeaXNK4DmxTNvekzzS89KTJYwlc8VUvJ0igdm4wKku51tI97YA9a868YeLPs8DwK4+YHHvTitTswtF1JpHz78UtSkk8V3Co52Zrye7kLTHccg12vi/Uo7q8llY5ck1xcETXdwQPrXfTR9dCk6UeRFqygjXEk4+XtUt1eSTKIkPyL0qO4kCR+QOopkUTKMkHmrlJIqnQTlqQhSDT1XirKwsTnFPZFA4FY8y3PQ9mo7E+k6c93qMUYGdxr6J07w8bbwLImwZKHtXjXgizkuPEFrhSVzzX1LLZhPDwiA42V5eJr2djzcTUs7Hx9q9qbW8kjIwdxrMzgYNd5480ww6nJIi/LmuByN+DXVh5c0UzroSbihrKhHvVJ9ySZ7VakzniomUMuD1rtgOauQjDHPetSxl2th+vas+EKr/NV6MqkyMelKa0OZaaHrXgDxBJpNyiTOQrEV9IaZqcV7aq6MDkCvkvT54vs4lB5QZr1X4ceLRPH5E0mTnAya8ecL3ODE4ey5j24PWZfzkE81ZjlDwB19K5nWL/ypWUmvNqv3WjyKe5zni7X20jTpLkPjArwZtZXXNZdp23KTXa/EjVhLp0sG7rXikE01rN5q5Ar0cspJ03JnkZjU9+yNPV7N7fUy8Y/dk8YrrtOdF09CPvYrHhZLuzSSXk0izureXGeBXdVvseTDe5uzamsQ+c9KgXWI7hxtJ3L0rPnja7ZETn1rYttEW2gEzgDvXJyo6JS0OZ8SXV5dtskPbitfwXbyw2pB71Q17UbGIFTjeKueEbpriPKnjNbYlNYc3wCvVO21yPPhqYt6V4pMAJDt6Zr2jW9//COSg9MV41Oo3n61nl+zPvcMtD1z4Af8j1F/uminfAEf8V1D/umivoY7Hg4r+IzxyMqe1eweCQB4Xu2A6CvG1YDpXr/geQHwtdr3IrxMam4nt4mZj+IFMuiSn615rpsU8eXjl2ENXpGuzrDosqnnrXmFk0lzKUjbaCa6cuh+6Z8djFzVUj0HTL68nhFv9oJNVr+BoJiwbEh6ms7TZZNOmDyHcK1L+UXUQuFYDNRUVpWOerQcNytbyGFxJK24VZv7s3DwqvK+lYjzNN+6Q8itHSF89yHPK+tTyW1OGo7RNm/gsjpKkRAPt61u/CuTZcbCvG6uT1CYtNFbIeG4r0fwLpA0943YglsGubFz/c2NsAv3lz3OywiIB3FdDbt8lc1aEHy+e1dHB9wV49E+mmuZWLStUoYVXHzcdKlHHBr0I6nFJWJc0uKauDTq0TJbCnqaYaVTVXJuTDrUmajU8U4GmmS2SCn1GDxRk1aYhxFNpc8UhptCuNzzSgmmmlXpUlD80A8000qirRLY+koxS1dibiYoIxRmlqWh3G0Cg0VNx3F70frTSRmgH0pXGO5paBS8etNE3DHvTsCgYpauwCYpMClz60hoIZFMOKoOeeelaTrkcVTmj5yBVIkr78daNw96ULz0p3IGM0DQ3cPf8qeDijce+PypyIWOSMCkMsRcirA4FRRripSelAB9aKM0Z96TBCfhSH2pcj1oz71JYnNHNGfelpAH40vFJ7UU0AYpMUtIeadwuJS03vTgaaYLUcKXNNzSE80rg9B3UUdOBTd3FJmmNLS4/pSg1HnHSlDUibkmfelyPWo80vNNMBsrYHFUJG3MavOMiqckZDHAq0JkG9c4NBYe9Oxg5xil3tjt+VAiu7sZBtUgVID608knikA9qQChlx3pdwxnmnBiBt4x9KXccY4/KkIi80e9IJAe5qQn1x+VNyR6flSY0N8z60K2ehpxy3J7UqRlmxikBPATmrY4+lQxR46dKsZxTC4c9qMccmlz70nFMaEppPFPNMIpFDM0tGKdUvQBtHIPJpDmkDc4pXGkc54suhDZhDxxnNfOmv659o11o5GJVQete6eO5nRVGPl2nmvk3xPqMo1edVyp3EVtBH0eV07q5zniK5SfUZDGMLk1nWYaN/MXii6JaYlupqxlVsgQMGuuG1j3pRbeo1EEtxlupPWuu03RRcxqAM1x8Um0hhXYeGfEEVncDz+QPWsK90HP7NXNgeDrqQDy4jz7UyX4f6izDajDPtXq/h7xnok6IjQKTXo2n32hXaA+VGPrXluu07HnVsxfwpHmPw+8GnTo2luocuOhIr1e7ZV0dhjotascNg9s32cID7Vj6hE62MkeCeK8bFc0ne55ntnOV2eB+LLCS/nkjSMkknmuCl8D6i2XVGH4V9Mab4bglT7TchevRqs3kWj2sRBijOK2w2MlTVjsp4lo+T5/CWowr8yN+VZsui3EOTJkfWvozWdc0KBGQ2yZHfFeO+K9bspN/wBmQDPpXtUMTKo7HSsQcDKgV8dxUrMHaJRVWSQvKW7Gp0B8yM+9em9jdS5mjokkeC04PGK0vBerPDrUSo20bulZzDzLH6LVHw5J5Otxc4+auXlXKysbJKNj7N0W78/SkYnJ21yev3A/tBo81d8K3XmaUg3Z+WuZ8SymLWGbdxXz1WN2fNpbnj3xFu2S7eIdM1yyW6XOljYPnrrPGdqNRvHKEEmuV0p/sd15EvIr3cC4xo2W587jladmKJ2tLNYj1FFkJriYsrYFWb2BZpiy/dPalDLYxh61nNS0PPjodDpQjVG3r8w70X09yY3RZsDsKxE1tcYjQ/gKt27S6hIqqCAa5/ZtM6Yw5zlNSspHLPK+a6zwMqxW+7GQDWV4psm07jzAxI7GtrwHGZbI5PNb4z/dzuwUVGrY7PX5kfw1KVXHFeKSN8x+tezeISsHhyWPrkV4tIeT9axwPwn3NCSSPZPgAf8Aiuof900U34AH/iuYj/smivegtDwMUv3jPFmJ9MV6d4PuvK8OXQJwcVQPg2G6QvaTeYB6V0ei+HfI0+WB5Nu6vGxFSMo2O7E11bU5TWvMm0eRgCRzXmtpMYJ89Pmr3/8AsK1e0Ng8o5/irhdZ+Hy2twTBNvXOcgVWCrRhBxkfI1pv2ykVbKEX1mMcmo7mCSFPKJPFbNhZxaVbDdJuI7U+W1OoBniXJPpQ5KUjsxFaNWNzkraRbacux/OiPUDDKxjP3j2pmp2LRTlC5U5qNLUW7pJu3966uRNXueLJ6WOk02FrrdcT/Lt5Ga9A8KaixcHcSFNedjU1lhjgjUIcYJFdT4fuBp8OGOSa8zFw5oWOzC2i7nv+h3pvSjD+Gu3gOFBryPwPqbSYQJkE9a9WSZYoRI5wuK8mEeXQ9iU7o0uCu7pSqwx8xwKox39tJHvWUEViav4ihgUxxSAtmuvmsjCc1FXOvXGODmnjpWZpNz9osUkPcVoA1Ue5ata44ihRzRzSitUZydyQClPFApTVpCUbiBqeDmowKcDVbD5bD6Wmg07NK5NgxSUuaQHJpAOpaQdaWrRI6kpKKq4rBRRQOtTcBDSVJimkUWGiPHNKDilpQuaVhjwaUDmmdKUMaZJJSmmg0pNaLYEIetGMikzk0pPpSRMgqNk3ZyKk7Uop3FYrmE9hSeUe61ZJIOMcUpxjrQBV8rn7tSKhHWn5Ofu0Z5xjmkMAoAoPQU7HvikPXrmgQCilpKBhgUhWinZpJFDMUuKWg0WFcbiil70U0hXEooxS4pMYmKXFFGKmO9gQtNNLRiiS1Jk9RhFJipMUEVT0RrF6DMYopTTazuxW1HA5OKdTMcZHWnoNxweDW0VoFhcZGKYYsjGafnHXindqaJZXMXtmmmLn7tWScUDkZpXAreV/s0eUfSrGRnFB460CK/leq5oMX+zVgHIyPypc8cVFwsVvJ/2KTyv9irPaggAdaoCsIvQYp6xEdKcGO7kYqUD1pE9RFGBRjnNLkUmeKdiuUUClpuaN1AbCk000Zo60DGmkJpxFMNFxpCZ5oJ5oxQRyDUPcHucJ8QSy2isBwB1r5M8XKP7cfHPOeK+vvHsIl0ZcHLelfKnjKwa21TzW/i7elaQZ9Tk8laxw11allEwXGe1VpFItQK25SHg246VlzYC7a6YS0Poakbq5UQ7VGafvKcrTSMjAp2zKjmm9TNU7x1NjR9Zls5Qdx616JpniW6mVfKkY/Q15LHES2F616z8OtCNwm+Y5+teVjoxhFzW55VWguY73QfE+o28qbw5Xvmuxn8bRhArqN2OhrEljstPtCGChwOBXn2pX8j6nuXhQelfPRre0djinTszstX8WXMrMsAZV9uK5G/8AEE6xsZZGH1NbtmYLq2DMAGx0rkvFumObZ2j4FFGSnU5XobU4I4fX/EM07tGjEj1rk3lkmPz81ryWjDIcbj61UktiOduK+uoxjGKsehSorqZ5QZFWIx8y5prIVccVZZcPAB3NdctjeyN63x9hbd/drB09H/tIOucBq2b3NtaoOm4Vb0LT1mtGlxlutcqejPPx2iR7D4J1ho7NYCc5FHjA5DSg84rjdB1UafOIn4Nb+u3Ru7Ayg54ry509TwJVOVHmmp3LhWYZZs1zM7uh87ac10knzTEMuRmn3emwyWm8EbvSu7De6j5zEzc6nMYdnO0i5appUE527qsR2DwRF9vB6VDY2F5PenZESua3k1zcxn8TL+n2x8xY0hDg9Tiuou4rbR9JeQlRI65HtU2nLaaTEPOIZ29e1ZPiSym1VV+zSEr6CsHUTnc74RUY3PNdQ1Ca+uHyxfngZzXd+ChPFp53xlKp6T4MaGUT3JwAc4IrsY7i3hjFtFGFHTIqsbUjKlyxIw79nV9o2N1+YN4flBOTivH3G7OPWvWdThFxp7wh+Wrl4vCirH5s8mxPWs8C1FWPsKNZSjdHZ/s/Db45hz/dNFaHwStobb4hxpDJ5i4PNFfQQ2PMxDvM4fwP4mW2lW1uGBEhxzXtdtpEGoWYntMMSM8V8oQO8NyjKSCD2r6R+F2vTR6W3mnOBxmvCxlJR95EYpOW5U1vSNQsZWmEbAD2rLS8E9qVmA3e9eoazqE2qQGJFU5HpXAXfhu6Ul9mO9eQpNux8/Xdnoed64SjEg4FSeGNSCztG+CDxzVzW9JvDuVk+WuTh32Fyw5GK9elSvTOeLdrs6TxFpdtKGuUYbjzXFeem5o2I44ral1N5QVdjg8Vg3Nmnm74edx5rpoxaVmXThzysiWzYC5znoa66CcPEDuxgVU8P6LY3CEzn5vrW1LpdrHOscR4PvWdbex7sMtmo856F8O7x8AY4zXqOtan5WhPg4bbXlfhxF0m18xeFxkml1vxeJkMCyAjpXkSjeVkRWjyxsyaLxtPaobcueCagTVZr28WZnJUmvPbmdpbwtnjNben6pHAgR24qakHFHmKd5WZ9H+GdRhfTo494ziurQgqDnivDvCl5dSSo8WSley2Ls9pHv64q4Suj0orTU0BTgKZHinZOcLW6ZpyoeKXNMOVHNNQ5GTWtzGTa2JDTc80DJPtQQhb3pNkqTY8Gnc1GAN1OJx0qVuaC5pRQu3v1pcY5FaoybHD1oBBqJmZVJqvFcZcqTzSbKSL3elpowRS5OcVS1E9ANAoJFJ3p2IuSDpTSKAaXmmWhoGKcD6UfWkGBUtjEzk0uKMAHIpe9TcVg6GgmjqeaacbqtSCw7NKOab0HFPH3c1aehn1AHJI9KXIzTcAUm4ZqEy7EhPAGKQrxmjPHFJk4xWhAobim980dBRk5pWKFPI5poHNPyD1owo6UBYAOKTFPyDRnFVYQ0Dmgig80DJHFFgCigdae23GRUMLEdJ3xSGVNxGaUdQVp3Cw72pcUnJOaRnI4pMoU+1JmjtSEEcipW4+gtIDmkPTmlAGMitEru5m1cXFGKQMScU7AHWlNrYa0GkUhWnnrSBiWx2p8qsO9hmMDIpQD1ApwPzY9KcTjgVLdht6Dd2aceQMU3HPNLwOlVFkXA8UmccClJGOtN3r61D3LDaM7qf980wMp79adj0rVaoliY2txS+4pMjJpjSbeorNjiSdTzTSpJqA3aA4xTluomz82KpTVhtNEo569qcGzkelIpB5zxTTgEkVm276GaTuPJFITVaWYJ15qH7UAQc0udLc2UWXTSc1DHcCQ4/Wpt2MVXMhMTcaUGk6nHakIOcChu5KHZphNFBAqbF2DPFHekyAaRunFJqwjE8QWv2uzIIyV6e1fM/xDtSl66unC9DX1XOoeMg968W+JXhk3FtJdxHBXORjrTpu7PUwNb2cj5tRwZXjPUVQuo284jFW5InttZkjfrmpb2Pjcg5rd3i7H2NKpzwuYyrzzTgRnGac4x9ahxhjmuhbG0HoaNgu+6jX1IFfRXg+wi07TBKwwSua8I8MWf2u9RsZCsDXrOq+KbfTrFIUkAIXHFeNjVKfuJHm19XoaWv3iTS+Yz7VSvONR1y3S/wHGM+tZWr+Krm6Zoo3JRutcrLA80hdiefescNlsd5s5lTuez6HqUcyKY3yPat3UY47ywZCASRXiek6xcaUREjHaPWu90fxPHckJLJyRXFXwcqUrwWhUabTOP1RRBqMkIHQ1nyDeMAc11Gu2Mcl490nO6ue8lhJkCvWo1PdSOlSsjKe2eRvlXpU8dqZJouPuHmtny0tU3EctVuyslWCa4cYBGRXfGXMax1MHxBKFjjUdhW54Pu4TbeXIw5ritZvTNcsgOQpxUui3JimVVY1rKFoniZhW1O61dUiv45IW49q1Y79pdM8vOeKwRtuJI0Y9aulGtxsj6V5c97Hi8yqJpGHfSmBi2Oc1Ui1VmYKx4rpLbTrfUb0R3XCmsjWtHsrKYi3PSuqlH3TOOXSkr2LzXUVzZxRpgsOuK6LQ0W1jLyRjp3FcboVvHFM81wcL/Dk1cvPEkyO0ERGwcDFOUL6HDVo+xd3uGs3LTX4Ctj5u1dv4VsFkt98wyB615TDd3F1fK2M816ho97cxWIToCK5K8HCGhxuo5O7JvE1zFb5itgMkdq57S9OvrucMY2IJ9K6i30qHUJxLLzz3rpIpLPS0ATaMD0rj55OIW5jEj8NqkHm3HygDvXn/jLWorZH062IwvcV33irxKTo0ogYbsdq8AvbiW7umklJLE969HBRbd2e/gItaHsH7P7u/jiIscnBopfgCP8Ait4f900V9DDY1rL3jxm0a3+0o0xwM1674a1zTbOxIjm4xzXjDqpU4HNdl4b055dJnkOcAV5mJpxlG7Z2Yqk3oerxeMbNOUmBNZ2q+OJHUiHBzXlOoPNaRsyMRiptDFxfxB2YnmuKGFjy8x8niqbhKx1dxrl3dodydawLiASSF5OCa6S3gt7eHM2DxXPaxdRb28jjFbUp2904m3axjalbSQxb1Hy1lfbShC9TVi6v7h08uRsrVOzgW6u1GO/Nd8UkrndlsZe2SRp2uq3EBBjzg1tWOsyS3sfmHuK0H0G0TS1dVG8iuctYxa3uZugNc0oqZ+nU4v2fLJHrs2rQx6A4D4bbXm76i8l2csetadxqVvLa+Wp6iuVlcR3gIPGa5oUbT1Plc2wns06iOmWdDHyfmqaEpIVDN3rBSRpXCx9a6fQ7MvMgnGRms68U9EfM04Ob909w8CrbCxiVTlsCvVLZlSJQTivLfDps7CyRwQOK27zxXbxRqEkHHvXFGHKz6GOFqzgro7uS8jg+8wGaY+qW8GC7gZryfV/GIcII5ecjvUF/4kMqwBZOo55qrnNODp7nsB1a3eFnDjAFQWWpLdn902RmvLotYlKLEsnDcGun0bUbfTkCSsNx560c5EZxkeghsJjvQAMZ71lWmr29xjawNaAbcNwPFWnctxXQnUFuaemC+DUSSVIASdwqk7EPUccA9aQMSay769MDqCavwyobVZPUVTlZEqNxl1eRW8Z81sVzw1FWvAUbK55pmv38Wxg3UVy2majGbhlc9+KwdTU6FTPU7aZJ4wyHJFWNrEbiKwNLvogoVD1roFcsmM10U5XOepGww+1KKcMAUhIArZszURwHHNKWAqtJOFHWqMt715rmlUsaqJptKnc1XluUX+KufudSaE5duDVU6osjAZ61g6pooHSC6B/jp32oAffrED5TjOTTfmClmzil7VlezRvLcgnO6rKyRkZJrmYpmLfI1WzJMRw1VGtcTpnQAoy8GnA8YrJtZ3XG81ca6QJnNbqp7pjyajbm4WNSS1Uor8M+M8Vl6rdmf93bttYGmQSJDHmU5avPniXz2R1RpKx1cModQQalJrC0zUYndlz9K3lIIzXqU6nMrnJOFmNbrSgjbSEZaiRkQYJrW5AoAJpwApisCmQaA4A5NHMMk+UUnB6Uzdu6GjBXk1SkSxxyO1LkAUgYEUgAbmquIM4+lV7i4WNTzwKsM6qhPYVzer30YRlQ4rmnKxrGNwk1dPP2g8VrWc4dAQevavNTfYvAG9a7fRrqJo1BHNZRqamrhodDkgUhGeaCwIpAa6Yu5hLQUHtR2zTSGByKXI2+9V1sTfQOpxSsQp+WmghASaxtS1u205wsh5NTVlyRua048xtE4G6m+dHs3s1c8uvRXVs4hYBiOK5y9uNYRGZJjsrkVW6ua+yO+S/t3k2K4zU+ecivIrTWrqC7UySEnNel6RdNdWYkLZpUcTzT5RTpWRqDrmhiRzSFht460qsG4Ndm5zTVkKPmFHQUdDgUjFV5Y9abdhRVxjkAVmXl15Ck1ps8eOorI1gwf2dMwxvA4NcuIk4K6OmEblW11WOaUIWwfWt+KQsmFOTXkmn3zjWBG0nBavULSZY4VIOeKzwlfnWo6lOxoYwuSeaqXDMEIFR3WqQW0Jkl6CsdvFdiWK8VvVqwho2KnB9CDVdRe2GQRmqVhrfnTBX6Vma5qtvdA+SvNc/Y3EkV0GY8ZryvrP7yyZ3eyXLsex2k6yKBng1O7qinJrC064SW0Uw8MBWNrt7qEJ+SXAr1pV4RpczOP2VpHTzGNomkMvTtXLXuqFJdsZ71g/2vqDqUDk5qu32yVtzZryalfmV0dEIancaVqRkAVjXSRt5idea81027+yygzZxXfadfW9xEpiGM110JuSszCrBJl9eDikJ55o6HdRkEmvRWxzLcTING3ikK+lBJCnNQ5pGhA8iq2M09WJ69KoXUyI2S3SnW1wsgzuzis51EyoRui9KE29a5jxJZJdaVMhGcitua8iTrWddXlvLA646iohVUWVTi07o+KfGMX2HxdMgGAGqdIEn08OnLkVvfFDSSniCa8VMKSTXD2OpPGoTdwK721UXMj7LLneGoye1aKQlhVOVFJ+X8a6aOEXy9Mk1mXWlzwTA7TtoVWzsejJW0QaZqL6cpMPLGorm+ub+TMpNXDbQvEBGuG71GLURnmldSZyuGt2V0gVV65Jpyq2/BFWtgxnbRHFI8o+U1m24srkRA0AZ8GpreOaCUPFmtWOzyRuSr0Wn5xt4rOpUdtBtKxViu7mcCOQGtezsbdF827O1SKVLSOAbnXJq1a2FxeS4kP7nqBWEKd3c5mtSpHpH2+UlR+7XkGsnX75bC3+zRnpwa7TUNV0/RbFkXAfGK8d13UxfXrsp4Jr0qUC+dQizAupC07MDkk1c04vE4Zhg1UeIs4K1sWkB8vL121PhsfE5hWk5G9ZXhM6Mx6V0MlwCm8dK4dLgR3KoDxXZ217YDStsoBfFeXUpe8dOWYf2nvMx7nWmtrgtGeayLjVJrqUs+aj1MxSznyfWtGPS0XTfObrit4rlR9hGmoxsjKk1WZUEQ4AqzZI90wZunes6SJFnJfpUn214RiA4rZLqfnmdSnGvsdA72dptMTAuOta2neJEXEcjYWuOtkknbc/OavNaKFG3g1hNKbszxI1HJanptt4o063jAEw5qve+JLO5BEc2Sa8svBLFCzAnIqz4bgnvULMScGsJ4dQhzs6sMnUnyHVX99G8DeY/yGuEvWha4YwHK12mq6ZImkuxB4FcEI9vHvWuG5bXR9rgsK47o9n+AX/I7xf7poo+AX/I7xf7por2oLQ5cTG0zxQICM16r4MgV/DN0SBnFeZW8BmYDGBXqHhki20OeENywrxsY7JI9HEyikcl4hgEdlIxHrWJpHiW0sNLaLkS5rodeRvJdW5BrgJLD5i4UYzXTg1CpDlkfF42teRryeLnll2mQ7TV77Qs9ssvJ3elcgNPZpgQK9F8LRW1uifawGX0Na1qNOHwF4LAzxL0RzsyCcbURs/SmWttNbP5gBGK9N1Q6PHa+ZHEgP0rk31GyRzlRisE21ZH1mHyz6rNSaM9teuwnlszYFZ0161y27PNbFzfafLEQiDcfasSJE+0cdCa6Ixio+Z318XO3KhVvnQ7STVu2t5r+QCMEk1pxaNFcoHXFbVjb29kuMjdWFSSWxnUozxVLlktC7o2hC1hWS7C7vc1bvdd03TQQpAYelclrOuXCXDRRuQB71gyJc3g3uxOazVJT1ZzUcup0XdbnYXHj++xtgmISprHxZdXW4Sykn61wbWMqDJHFaGmRujkUp0adj28NGe0lodb/AG+4n/euSM1oSeIGwjBjgVyfkkMWb61atLiKWN0bGR0rjlRXQ+ez2nGkk4noOl+KIXjwz/OOlasV/qd84eOTjtzXmlhGyTFs8ZrtdIuJA6qucVzVKfKfJ0XdnqXhv+0QgaViQK7yyvZdwVycVyfhY7rUBga7e3tQcHFckZSvY9dRXU04poiBT2uVQEg8AVCsWwVl6lMY0bDYrebkilCNzlPEviWCC6CFjkHtW7oGvw31mqb+3euB1qGOWcuxDHNR6f8AaE+W3Yj6Vze0k3Y6VSilc7HxDavctmB1x9a5caVcrdJ5TKD35qlqsWs712SPz71XFhrKlJd74HXmtFbqQ9NEelaNaTwbGmdfzrsYZw6jaQfpXjVnNqrsE3v+dd1o809tABO5J+taxqJGEo33OokulWTaTzUpkDR5Brlb+8YN5wOAKuWWph7cc5NNVXN2QOCS0L1yWPSq6WNxOcrWjbxCUB2HBrQQxquF4NdXso2945nNo5LVNAvbhUEfam6f4bnjIM65rsM9yaBIiqSTWPsI7sFUl0KCabFGmWA4rntd1SzsYHXIDe1XNd12OCNo45Bk+lea3QudSvMMxKk15+IlGGkTspRlJ6m/pWuw3EmA3euiGpRLJtOa84e0l02cMOldn4fvLe7C+bjd71nRnfc6KkLLQ2ZL5GT5AfyqN55DbkgnpW2lvahN21cVyms61b28zwoB+FdU5qETkgrsxTcXUuoOsTcilmN9OpCE5HWqdpeCK9a5b7rVsWk8eHY/xV40qi57noxirDfD9w63TLKeQa7+O7QIoJFefWkflPcSjqeRWjpFzcXExRs9a9WhiL6I4q1NbnbfaExkVh6jdXDS4jJratLfZH+85qZrWFwTtGa9eHvK5wMx7CS4MYDk029mnibO7A+tac0kFnEScCuG13VHu3aG2Y59qwrVORG9OnzHS2GomSYIXBP1rdLbkFeNWF/dWN+DM5xmvTtP1KOa0jfcCTWVCvzPUqpRstDYUBeTTDKuflqJ7lTHnNZn9oIJdhYAmuiVRrY5acG3qaszp5Z5A9ea5TUrI3BMkTLtHvVzVIrl4d8TnGOxrgdVk1RAyRu4Hsawm2zrjCxtrobT/v1K8e9aenYtJ1R2H51wdte6pbac4d3/ADqGzu9RubgAM3XrXPGTuauOh7bDKkoG0g/SrK43YrlvD0dwkSGViT710555HWvRps46kQYnOKXoM0g96XcDxWyte5irbGFretw6bGRJuyemBXlmt6pLf3IclsZ4zXsV7p9tef66MN9RXnPjDTYLSdPKUKPavMzCc1B8p3UFG5ztrqE1vgqxxXQDXll0wo7ZfFcvkHgCnxqc9OK8Gni5JWkevCjFq5On73Mjeua6/SfFdpY2wt5C24e1cqpWNMgcVc06W0kuAJIx+Iow2ItVbMqtFHZW3iy3luTknaa3otXt2XeM4Neeu9r9tKxgDFddYzwJaqGUGvfo13JnBWpRsap1WPOeaxtb1iURBoSQF61rwLbygttFYmtT28aNEEBLccCqrVJrY54Rjc5s+Jbu4BEUh4rNn1nUpSUkZip61r6VobzTFwmFJzXTL4dgJUmMce1cTlUq6M6lyxPNIW2agkxVsg56V6HpOsQTssBznGKtT6NZiIosI3euKpW+m/YH8/Z+laUaMqT0FKUZId4mki+wPGudx9K5Cy0ea8b5A3PrXbW9qdQ1APIuY/Q1uRWFvA2I0A+la1cPGs7yMFUcdjhU8J3ZGNtQ3Hhm5thuK16QY9gzmqktuZW+bkVnHL6adyvrMtjl9C86xik+0Zx2qK7judXmKwdBXUXOnrIFEYwO9PtbFIBlVwa6J4aMo8rM/atu5i6X4cWOL/SUBatP+xbYA5QYrVXgY70YIGD3pRwsIqxXtZLY5S60WF5sInFa+mWH2WNQowK0jEmcnFODIowDXTCEYbGcpykKTxikYhELelNMgqndzlYjgVUqhEYtixahHLO0YPIqS5mPlnawBx61yL3LQ3TP0yalvDPcQ5jm28etefUqHVGnfcztZfUPMIjkHPvUuhjUQp81wfxrn9Qtb7zAPPJz71d0e0vImG+c4+tc/tXexr7NRWh2wtmlTL81FJpy+WSBV7Tl/cjc26rxjVhgV3xoqSuYOo4M8X+IPg9b/S3kjiy+D2r5V1eym0nUpLeRWG0+lfoNqGnxz2rRsoPFfPnxI8Ax3CyywQjee4FdtCcYe6z1MJjHDQ8X8P61a20i/aDxXbSajol/bqsYXdXmOo+H77TpiGjbA9qoi5vbcjAYYrodGE9Ys92GLi9Wz0efRjLlrTbz71jXOmXsEoMnI9q5+DxFeRYBdhj3rotL8UW8hC3XzH3rL2U4vQ6frFKS3LlrNYxR4uI2J+ladrqGhRsN8TZ/3a07DUNDuI8NGmT7VrR6fo843qsY/CuefNfVGseVq5jyXulTx/6NG2f92qcWnajcXAa3BCe/FdparotgN8ixkD2rn/EPjDTYVZLPCn/ZpwjJnJK7loWobJLKLzNSKED3rndd8Y2dqjQae21hxxXB6t4mv7iVgJm2fWuanvXlJyctXo0sOtzlq1lHc1dW1y6vXJlkJH1rDe4+bg1GySOc80+K0ZmGa7lGMUeZKpUm7I1NOjNyQO9bL6feRx9Risu2tJbcB1JFX4tRcyrC7E54rmnzPY0qYCFVXnuZ8m6KcFwcikm1B8bQxrqlsbeWIbsbmqjNoaJIXJG2ojZv3jXDYWrh4NxWhgRTnbvY/nWgNZmeHyMnbVG9hVbjy42GK0bKa0hiCyKC1XOEdzWnipXsUpQ82NoNPjt9ijejE/StWO9svM4UV0em3mlYBljVvwrFuVjnxeAWKfMc3YskMbO4Ix6iqM+txfaCqngda6nWzaXkLCzAT6V5+2myJeHdyCaqjTjJ3kfJY7LamHXNY3pdVsZ7FlIO8j0rpvh3AkylWHU8ZrmIdOjMQ+UHius8LyCwcbeOa5swf7pwicuAm41Ls7fxPYRw6HIQB0rxKcBXYY717LrOoLe6O8RbBIryK9tjHIwznmubBpxVmfoeGrqUD1X4B8+OIsf3TRTfgGSPHcQI/hNFfQ037p4uKd6h55LpbOcwny629JintLdt828VTS7e5+WOM4PcCtGKOSO0cEHJrxpz9ppI5K+I5tzJ1m6jZWJGa5VnVgSBgelbuo27MjOT+FYXknyy1dOHgoqyPnsRFydyESIX2hcVoWt28TgZyPSsNmMc+auW8uZAxroqRfU+uyGqoQOjvp5ZrQc4FYEkEjtxkmumtYxewCMCpJLO1s1LvImR2zXPBy2Pra9WEleZy66bcFc8gVG9k6fN5+CK1bjxDEA0EcYPbIrJWG7u5MorEE1vqtZHiVJUnrEu2mqy29u0e/J9aj/tacy7i5xWjYeGbq4GTG2PpUd7oD204jYYJrm9pScrXKeLlTh7pnTXQuZM7ctVi2uPJIEi8e9VzbtYXWWG4VoLAl+u4YXNdK5Y69DONadXWO5OuoWsnyMgq5ai13FvMC5rl7vTp7diQTj1qh5tyrYEh4p+zpz2Klja1PSR2N7MsQIR92fSsiJpxPlGIBNUrO6cviUlvrXQWcUbjPGTXPNezPLzeqq0YmtpyzDaclz6V6H4bLPPHG9oQSeuK5fw9CBMpdcjNexaMbARLKURGA715VepfY+foUmnc7nw9YrDbqxHauqRlAG2uPsNXj2bFIC+tTR+I4xfiDcCPWuKLS3PRnd7HVvKAuWOBXOa1D58TeXdBaXUdUhmj8mOUBvrXM6oLmO0LrIxB9KcptoukrbnPXFnLHcuZLvzB6Vo+Hbi3s7mR52Eg7DNZP2G4di5kJLdqv6b4Vu5JGmLsFPNcybudZvXnijTjMqGyHXrW7balpMtgXMadOma4q+0HCnJwRUFhol5LBKyzNtTtmtHew0o9TqjrmlRs0aW6hj0NSW2oK7gA5BrlIPDlxcSb97ZWte1sbi0lAZWIHfFQkyKjgdLdwG4sWKcUaTClvgzTDHoagTU40j8hyBkd65PUdUmN+0MLnHtUU6ns5XZKpOSPVF1eyX5FlUY96hXXbIyFfOUfjXkU8V/CPtJnbDe9RLp2pSfvxO+D71tLGJmcsOluext4gskBJmU/jWDq3i6EQukLDJHUGvPRo2oSIzfaW496pJZXKzFZJC2KieKaWprToxNGOS8v7kySTkrnpW7bKI2VsciqWl2nIWttrTy5kX1ryZOU3c7FHlRVvFW55IxWSksun3gdHwgPSuiltvmx0rF1K22sVHNODmncza5jpP+Eib+yi2DnHWubmWS9czkE5qmb3EH2XFdPpKW5s1Dlc471tOpKoQqdjDVVYeWw2Y71bh3IpCncKq+JUMK7rc9+1aHhSJrmFjKM8d6xVNPQ0vZDrSY+aVb7p611dhdabZx7iylvrXG3zC2e4VSAecVztnHfXl0R5zbSfWu2lFUzOcU1qevf8JFbYJ8wYHvTD4otcfeH515zPpF1HOsXnnn3qC60a8gw/mtit/rbi7IwjRizo9d8RtdMY4WwPaqGmyBQHmO9qybe1Zsbyc+9bL2RttO+0hs+1eZWxNWo7I6owjEo6oySsTH8pp+g6vPbXJilYsg6CmW9i965bJAqvHCkepGEkAqaVOdWD1CfKz0c332i3BU7ciuX1KaVLpGWfaAea14xH9iULIM49a5zVLaSZsRsT9K9eVWbirHNyRudFHr0K2yiSQNtHIzWTc+I9OkuRH9mBz3rCXQb+eNmy4ApsXh2ZY2klJBHrSc52KSidVcXGmT6eYljVWbvUemSaVDGbYhBIej56VhwaJcXNm0kcpOPQ1iXOkajFPlJH3e1RGbvqU0j1C31WCzcRBxJj0NdNZ3a3MQcLjNeQaLa3Pnr9okOfevUdNZYbcDIPFelTqWRy1Io1S67sU7gDNY7XhE/tmtSGZJYxyM1sp9UcTgrkm5WHSvO/HltNJOjpnaOtdlqGorZ9KoyGPWLOQMnOOOKyrp1IWOilaLPKbdUAKsOanOxBt7+tbV74bktneUZx1rN/suW4QsMjFfJVsLVU9D16daKRWQrnBIIpWUjmFfm9q1rPQlMWZJQp9zU/2OOybcCJB7c1rSws4asc60Wc/a2l7c3gAYqc9a9HstOMenr5swDY71i2co8zzBBjPtWu6TXyBFYpXuYWKT1PMrO+xNZzSRmRfvDtSWdp9svJDPHkA8ZrWsrJIYwHwTiryRxxtlVAr1pQi0caumNt7aGFcJGFqbAzQXB6UpHGRUwgkNtiNFGeStNaCF12stPDjGKa2MYzVSJuxqQRQj92uKlAB6ioDKsfUiozc7h8tZpFE+DvOTkUnAPIqml8wkKFDxUv2gsfu1QicsF4x1oLKvJNVnlZSPlNRyl5E44qWxpFlpo85DAU1rlNhPWsZ7efP3jSASopByaylI0SLkt22flNV1uXDcmol3d1NNcnd0rJzZpyo0ku1A+YVBdX8AT5kBqi77V5OKz7hlkGPMA/GsJTZooIpa9eRyIggXYc9RVI2t1dW4Md95eBT57TzWwrbj7VPHpE6R8SHmuaTbNlZFC30m6lSQvf7ivQ0yPTb4Odt/gCrgtprPchkOXqMRzKSCx5pRjrdl7o6XRGeGALLdbzW+tyEXOM1wtrb3Ec4cyHbXSRzjyducmuyNZpWRyThdmuLlJOM1najplveRnegbNVgWVt26rq3AWIEtk0czbuKEGjzHX/AVpdFyIAM+1eZap8OVDvth4+lfTTmKdOcVnT6XbyA5QV0U6rR0ptHyNqHgGZN2xCPwrl7zwnfWuWXcMe1fX9/oEDbj5QwPauJ1nSLLY+UXiuuGIknYpVUtz5iW5vrF9rOy4q9F4ovkGwTkfjXReLdIje7xbqMd8VzkPhtmQsxx9a7Yypzfvnasa1GyYTa/qEq4N0cfWsmW8md90jlqfeWbWsxiBzUsentLbFiK3fs47GFXMnFWi9ShcSLJGNvWl07TGu7gbm2imzWpgbrkVZS9+ywhk61pzNL3Dmo4h1pfvDRn0mCGP/XjIqrGIY35YHFY73VzO5JkPNTQ21zKRjdj1pyh/MztVRr4DZlu0K7Vqh5uJt+MEU57X7MoZnyajj/0mYKoxVO0VoN1qkdZFs6rMGG1jxTrjV5nttu8g+tSrpW6VYxyWqxL4ZuiOI2x9K4nVpxfvM6o5lNwcbmDFazXJ3m45NXV0y4Vc7i1Nk0u7sZeQ2BVyLXVgj8mSPnpzW/Nz/A9CMNKla8ikLaRH5PNaVlvQ/N0q5pkcGoXDMzqoPqas3tqllkqciuarNp8p9DhZU2rxMW4uJQ+EfFQtKABvOWPeklO9i3pWdJI0s6ID3ropLQ8HPasfZtM6Kzu1SIq3Oa29LnjVvMZgQO1c5HZFYh83JFX7Ozl2Z3EVy1km9T8+jJJ3R09/I13bkQy+WK586Y6gvJNvq6BJHbkbiTVN55E+8T+NY0t7H02DxGh6V8EFVPHcYCdjzRUnwNnSTx1FwM4NFezDYitUvI800rWRZDyURX3dyK6iG5SW0Z2ADHoK88haK1G7fuYdK2tO1GSYbiMKteTVotao5aqT2NsaRHfkvMdgNY+s6LaWluzRygkdq0J9YjjtyQ2K5xp7jUrr5ctEe9OlJxV2eZUUr8qOduYsZIFJbhhjiuiuNNRF+c4rKeFomOF+Tsa6o1lUPUwDlRkosuRa0dPj+TBJGK566u5rqZnZ25PrT5vLZzl6WytZLu5SOJNwJ5NdK5YR5me7iK0paGjoelG9mHGa9p8IeC0umjUxAg+1ZvhLwoIVhcLuL4yMdK+i/Bnh2O2gSR1xgZ6V8tjcbKcnGDMHLkpmEPAdpYacW8tc49K8e8YaDHFctMvBXtX0t4luooLRwCBgV4J4iJvbphj5CetePRrzhVvIpRlUpnlN/pjPppuETc/piuZtkvEmAeNkGa950Xw/bXaiEkEGs/xF4RgtZGCIB+Fe7DMYJWkdGFvTlqefRmC7tRBJgH1rF1fQBaxCe3+fdV/W7OXTsyQ5OKg0vXkuSLa6GMcc16VHmkueGxpiqlOorR3OahQ78ONprZ09ttwihsjNbmo6FbyQ+fYv5hPJA7VlwWqwsfm+cdq3m1NWPksbGvF67HpWjLapbLI0gBAzWguoNPcgRyEIOODXmAu9UDCOOJip71swajc2UW2RSCa86pQcThVaaPV01o21oYEfO7vmqL67JASysS1eav4kljBHU1d0/WPtTjeefSuV0L6m1PESkztY9fvpLnzW3YPvXR/8JZO1iIjHurgft0ykIsPy+tdToJsrllF3KI8+tc9Sm1sdyr+9Y1dM1eWS4LMnSuh/wCEqukTyo4OnoKWw0vR92Y7pSTXRWnh2zY7wwbPtXMoSuenCaaOW/tC/wBSB3wlataZdX1mkkItyQ9drb6VbR8bQKvx2Noo4QE05KY+ZXODbUr+1kBS2JB9qur4guGi2PbAH1xXWy2Vs3BjH5VVbRYJBkAD8KcITYmos4+exN2puWJXHpWMkaxX3973NemnRFa0aEHAPes0+EUB3hsn6VlXoyktNy4VuXQ5q9jW5so0HXNdBDapHpSAqM4q2PDqIgy3I7VeFnuhETcAVlTw7XxBOvFnJ8Kzgd6zJ7Vt5ZFzmu1OjQls76kTSIAeSDRLDyvqRGtHocdZR3SuCITW/DHcTXMTPERtrooLS2iH3RVoLCGGFFdFOitiZ1ZPYw7nSzMwfBFV28Oif71dTlD0pQcdFrteHikYRqzOObwPC7bt2DVhPCKIoUSEY966oSH0p2/is/YQjsW6szmn8KQyxBHbOPWr+neHobFGCHqK0jKq9TSfaox/FWio01r1MXVmc7eeD4p5mkLn5qjt/C8dnynJrqRcxt/FS+YhqlCnux+1lbU5WXSHecS4JIqtfwz+UVEWa7RRHg8CmNBC/VQa5quGjLWJpCseTzRXgkIWA1M8t+9n9mMDYr0p9Otyc7B+VINPth/yzFc8MFJO5v7ZHmUF1fWilRbn8qw5JLl9SeRkK7jXsE2lwNnEY/KsqTw1DLNuIx+FKeGk9Be1ic7Zxf6MGaQgketNguGt5GbG/B712MfhyDYF83FJ/wAI1AvR85rdUJtWB1I9Dml8WSofKNuAPpWfquuzzxmNIsAjsK7I+ErVjuLjNH/CKWp6sDW31ediPaRMPwrMkdgwnOD15rP1DWo4dcRAoKZ9K67/AIRlIxiOTA9qyrjwXHPP5pl+YVj7CSY/aRGxw2NwRdmUIT2FaVtdQoQiS7hVJ/C8iW4jjlPFMtdFuLeTDMTiuhQaRlKSOgZfMjyvNV4JpLeRuuDU9sTGoRhVpraOUAg81a00IUonMazcTSMCqk80+z1iS3hwFwcdK6F9MhdcPVY6FB5gIfiiPPzWJ5onOXWt390fLW2yD7VPZRXLx7Wgxn2rrYdOtYlHyg/hVlUhXhUFaSpPdh7RHGy+GpLtsl2TPoavWfhdIAN7lsetdSPL9MUuFPerdOLiQ53M6PTYY0ChF/KnGwX+Hj6Vd4HSkLUQhGIc9yFYdoAz0qYjK4ozS5wM1rKStoQ2iqzSJyBmoHvZ142Gr4kDHBFI0cbckCsry6FJpmfHdSseVxVkEyHripfJjHShYwrZBp8sgaRFJZhx941JFarGOuakL00ue1WSOaJPQUhCgcAU3cTSMSO1A0T5UjkComC57VA8jjtUDSy9hWcikXDsJ7VG+wcYFUmkm/u03fMeq1i9S7lssg7CoWjRzniocSnsaljR+9Q4lKRUubJJARuxWTNogfOJD+ddP5CsOWxQtrHn71ZumVznI2+mPZyFhlvrUkt1docLCTXWC2iB5xS/Z7fuooVMOc4KeO8urqKRoSAtaD20shTMeMV1rJApGIxTWSPsoq1Rug9rYwxa/u9pGKlgs1XjdV6ZBuwoqMR7Tuzz6VmqdmNTuRtZD+9ULWhT5gSatNIw7VGZmPBXitJJJF3ZmSiWI5XJqrLq5t0JlO3HrWxJIhU5ArldeFhcJtNyEYdRXMp2ZnKUjK1Dxmw3xKAQeM159rWqs6OFc5f3rR1YWUCPtuQxArz+a6klusr8yg12Q/mObnvKzMm7u3tJXaUZ3dM1NZPBqMfzMFNY/iy6y0YTr3rE0u+mhk7gZr0IUm486MamLjB8ptazo/lTGRBuX1qO2jSa2MAwGrbivYry08uQjJFc1JOLLVRsbK5q43bsZwkpe8zM1G1MUpjbtWLLGw4UZrsNXtpLi1W6iTJaq2jaXGzeZqB8qPrk130prY1VOre8NilpGkfavmuF2AVruLfT43jjwxNVdT1e3gJgtSCBwCKr6XDcanP8wOKirJpcz2PpMNUpqNpbmZcx3EsjFFY5rX0XSppLZppYypX2r0vw74IS9KZTP4V0mteE4tKtiioBkeleNXzOKXIgnDmepwfhnQBe6hHM/wDAele9ab4Gs73TFcou7HpXlWgl7K6wqZGa978Iagktsisa8bEYiU5GMqXKro8Z8Y+C0sjJtiHHtXimt6KYJGfbivtnxbokV9au6ryRXz34n8OBnkjK4A74rpwuOdGShJmlFRcLngqyzW8uUZgB6GtePW3niEMnbuah1iylsr6WNo8IDway18vIIbmvroqFaKkOjiJQnyxZrkFgSO9QwWjtKXCnIq1ZYZQOtdBYWqnkrWM5ez0McwpTrxZVtLfeo80lT6Vs2yKo2E4rJ1aV7acMq4Ap1rffaMSA9K5pXkuY+O9jKM+VmrcuIFyvNYV1dmQkMMVbvbh1hL4zisSSdJYtxOGopx1ue7habR7B8BlU+O4iGzwaKqfAFmPj2LByNpor1obDqL3jw6SWRmBJNdRo2+Syc9hXM7GJ5rv/AAxZK2kTOw4xXJi6kYq5686Mexi3ELTIYxmtjSlt7DTSsmA/vUN9GLaFpo+1YVpcT392Fkz5Wa5oJ1Y3WxxRhTvZrU6N7dr0lgPkrmtZuRbk2yY+Wumlv1s7IwwkZxXFXJFxfF5jyxrWlFJnd9U93nGadpF1qU48tScn0r2Twh4B8oJI8XzH1Fchp9xFpFklxbY34ro9J+JF7azoJWATPpXDj3Wqx5aZxqXLLU958N+FdhQ+X09q9HQf2fa7cY4rzDwf8U9EmhVJ7gCQ13U/iPTdStiYZlORxzXzlSjOjDmluKTc5WWxx/i/U2MUg3V5be3YFlLIT8wrr/FcrPIwU5BryvWLmRFaHsa56NN1JXZ6sbRp2R1vg/VP3qtnvXa6xZfb7NptueK8o8KMyOg96910q3+16WExnIqcTHlk0iFK2p4Nrek+Y8iOvAryDU7KSy1SXbkKDxX1L4l0VY2YqvJryPxboVv9mEsS/vf4uK9zK8byvlmHsb+8jkdD1ua3Ijc5U8HNal8kCyxzW5yW5auQmElu+AMYq5a6oNhVm5r6Fxv70TPExg4WkdU2prBa5UDeBWH/AGxPeS/vuOajilWYkSHr0rSTS4msmmUDd2qLqWjPiqq5ZGdNuZww6U+3vGtpQyNzWeJrhLnypBhSavwwRGUO33aUqdlqRyu94nb6Nqpu0WOXFdHAsSyAs2B9ayfD1npJgSQt85rZvbaOSLFvk4rx6z10PRoOL1Z2GmtaxIjrJz9a7uw1hFgQK1eCpqslswi3EFa3bHxLJAAZH4NcEptHsRnCx7Z/bBLAFq1be63qCDXjtv4qgdl8yQ12WkeIIJgu2QfiaxlXsXZS2O+ixIPm61aRAprlf7Tk8xfLYba2oNQDICxrpo14mc4yWxr7lxigMRxjiqSSh/mBp/nNnArrvF6nJKMty0QGPIqKSNT0pEkI600vhsmneIRTe5H9nAOaPLAqUPuNKcAZNTKxpaxWZMHik+YDilknROpqEX8G8LuGayt2LUWyTfIp5qVbo45phkD0qwgjNUnJkNWJPOLU7cx600R7ad82MAVaTIuIYg/WmGyQ807LjrUqs1Xp1HYr/ZNvSlCOvrVrcaTcT1ptJ6IXqQ7nHFIZHXmpWI3YpGVWFLlewXSIxOxpwmGeTzSiJcUnkxk5zUyclsCdyTzVxUispFV/KHQU5QQaqEG9WNolABanjjrUYyOaUktRzWZKdiXk9Kafl60nmbRgUzJJya6FLQlyJd/HNNDrnikwD0ppUA5rPqUpEvmKvJAppKMd2BTCC/A6UzaQMU3YbsDQRk5pyoqc0wBqTL5IPSocdLiSuSO4bgU1WYikVO9Clhmoje5XKOyw6UAvTTIw6UCRqJylsS0iXcwHNKrHNR7809SK1he2orInHSkNM3ccUbq00IjHUkApxHFR7jSF+1LQJRHBVprcdKaGNIZKhuwQTDJp/OKj3Zo3GhVC5IkxShRiow1P3cU7kjqQmmnNJzVDAjNM2gHpUm6kOahjGbAe1L5YxwKQsRTGlYKT2FZvQpajsc4xT1C96oHUI1bDMKlS7jl+61CaKcSyyA9KaFxSK9PBBqtCNRoXJqNsg1KGANMcg9KNB2G8mlGAMZpGbbgUbkC5Y81LlYfI2IAM/NUEzqjZzxVa7vRHnBrnrnVZfNwT8tcVTERTN4UrG3NdqCeazZ9USPILCuT1XxGlvkCQZ+tcleeMIXypkOa5nVc9jVpI9EvNdijjbDiuJv8AULV3kd5evvXK3Ov+YCd5x9a5e/1V55diMST6VrTpvdmblE2tUkgnlKxyZycday7qA2FuzEdRnNPsrKREFxcAgdRmud8T+IHkbyYW4HFenSg3ocNRqL5jmNVkmur0YyVBqoPMimAI+WrUDXDuZGA2d6V0e7uRHCMg8V7MFaPKeNVXPLmJFlm3f6OSRVa4ikLeZLndmtRE/s2YQyDDYqhPeJNfBJCAtSopbCp80nyo6/T/ACP7EjM+MAd65LXdS80tbQnCDpii/wBZVLUWsb/KtYat5jbieTTp05J8zPucJTjKml1KSwPJcKMk816n4ZsRDHEQvL1z/hzQ1u590i8V6x4b0PzbqONU+VTXm5hjElyj9jyNtnpXgnTVS3ErKPWqPjy4TawGMgYrs7S2XTNNUAYO2vMfGdwZWfJr5OpLmmhwlc53S2jaGVmxuB4rvvCl+8cqKG4zXkNjeSLfCDPDGvTvDqbJ0LVVeLhJM0lJONke0xAX1ns6kiuB8R+FjKzsI/0rsdN1S0srcPNIFAHc1znif4iaDaROPtA3iumFNVlzLc8tSlTnZ7HhfizwR5sb/uuR7V4nq2g3WmXDbkIQHjivavEfxCe6uJPsrgoelcTc3w1kMLvGMZr6DASq0o8stjWpJSleBymiFS22Xr2rt9OiCjdJwvauBZ0gvT5Z+6eK67TtSWazKTNyB8tduJTkuY9KjFuF5EPil4mQ+Uc8Vk+HI2lXnpmpdTyIn3Vo+DrcSQMxHelVlyYa54dSipV9EWNWtGj05mA7Vw26TcRzjNeua7agaDIyjnFeUbXyeO9Tg6nNE9ajQS0PaP2fR/xXMOf7poo/Z/DDxzDu/umivZhsebiI2meMBR3r0vwkitoVxn0rzcDNeo+EFUeHrk47V42Ld4nvV6VncwdVVRbOh6VyXmi2Q+Uec11OuqwtZHU+tecu9w0pwxIzWuDptx0Z5E8RThUUGtTVa9lf7xqjK7l9wq1bwllBcZrSFjHFCZpVyrDgV1q0ZWO+tJxpOQ7S7+ORRDcNxWsdMWVd6dK4eSUpdsYuBnit7R9bnhbbcvuT0rCvRl8UWfNLGRlKzOx0W1Fskr7sMvSp4vGuqafeBPMbywfWsr+0BdoFtXEZPWmNpMjDfNIGzXmuKf8AER6CqRtoeoW/iq11a1G58yY71zWrIJJ93auOheWxu0ETkLXXwM15bB2OSK82pQ9lLmjsdtKXMrF/w6uLpVA71774VRzCqkcYrxvwxbRC4UuvOa9y0G7srSBWkZQAO5ryan7yo0iqzSjoQ69oL3EbOF615Pr3hxtsisn0r17WPH+i2cZRwrY96831n4i+HpQ37gE/Wt/qk1ZxMqOIfU+fPEvh+6tZnfZ8ua46OCRZjxXu+p+I9B1NXQ2wOeleXavaxQXm+JcIx4FfWYarJQ5ZGOJftF7rMgCYFSB0rVg1V44/KY4p8CxFkBXOTUGrWX+mL9nG0VspxbPka9OcJXZI0aTncPvGkhSUTiNhxV3TLVldRJya1rzS2ig+0qMYok+hMG5KyGaPfC01Hy5GxGK9GS7tbiyH2YguRXkEpJiEg4bNdd4R1JYplWcFhjpXnVaN3c1jeGjL2s2zKokj+/3qlptyDKEuW4BrR8TedJB5lq2wGuEt57lLlvNkzg1k6Ckrm3tJHrIk0x7fKMNwFcxfeIr3T9Rj+yufLB5wayF1BpIcRNtOKrQwT3spEkmahYNfE0UsROL3PXfD/wAQraSJYbmX94eOTXo+lautzErCQEH3r5XvtPmsnEsMmGHORW54b8a6hp1wgu7gtEDyKwqYFtXgz0aWNj9o+q4NQCsPm4qRtVQPgNXlmm/EXS7lFXaAfrXUWmq2V6odJFGfevPftIOzPRTjNXR3Ed4JIgQaX7fGvDmuehvY4xgSjH1qJrpHkJMgx9aFXa3F7K+x1I1O2UdaoXesxjhWrClvbaOM7pBn61yeq61FbEuZgVHbNUqrqaIHBR3Oq1DWWALB+BWVaa2Jrtf3mcH1rzLW/iBamB4YhhsYzmuW0fxlNBqAknkLJnpWiwtVrmTI+tU17p9V2WoRPGMtzWpHdR7fvV4to3jyxuXRRhfxrrX11ZlH2edRn3oU5R0ZXIn1PQVuEI61IHAGc8VxFlqMmB5kwb8atLrDJKQ8oKelaLFJboj2R129SOtAcVzn9txbeHH50qa1ET98fnVfWovoS4WOhL0BuKxxqkJHDCpE1KI9WFUsQuhFjTLCkLms1tRhB6ilGoxdciqdcnkNQN8tIGFZo1CMnG4VE+oIrY3j86z9sUoGsZQD1pwfIyDWF9uVjxIKlW8Cj/WCrVew+U2lf1oMgrHXUI+7ikl1OJB94Ue3XYORGtv560vmjua58akrniQD8af/AGii/ecGl9YF7NG55oA4NAlBPJrDOpxYyHFRf2qmfvil7cPZnSiVQOtHmKe9c6NSUjiQfnSrqIB++Pzp+3QuQ3y3pTTKoPJrLTUFP8YpJ72LaCGGaftylTNdZV7Gomc5yOlY41OMDBbmnR3LOCRKMUKtYfszWEqnvSh1JyDWDNdlW4lApi6mE435pOsL2Z0gKnvQXUcZ5rnH1XAyJAKlg1FXOWkBpfWB+yN8MaeH9ayhqEeMbxTGvl/56D86pYgn2djaMgx1qMyDNYn9ooOrj86d/akOOWH50/rAchsb8jg1EZRnrWO2rxqcBx+dJ/acOPvCpeIQKmbayjpmneYAcE1zzanGOVbFIuqqfmZ6n26G6Z0okXHWk84Z61zv9qBuj8VKmqwqPmYZqvbiVM3jL71G84Xqa52fWo15DjFUZNdSQ4DgfjR7ctUTshKGGQaQzqe/SuUXXI4o+XB/GqF3rxKMIpdpPvS9uP2HmdrJeRYyGrIvtYjSNkVua4uLWpIAftFyGH1rC1nxpp9uTuwT9azlUctEP2XLq2b+o60yEkP+tXNF1zeil3z+NfP+v+M5rm6JtZCielbnhjxtDBbpHdnc/c5qfYVbXuEcRT+Fn0hHqsXlbi1Sx6pEf4q8w0zxNa3rACQBT2zXSx31rsG2QfnWMsRKGjNuSMldHVf2jHu+9U6X0W05Ncc14mRhqvLeQiMZcD8aFiG9SPZpmpPqaK/Xis281V34iasy+vbVFLGVePeuVvvGenWBKsA2Pek60p6Ip8tJanT3F+6xFpX5+tcRr3i+1tIXTzPn7VxXiz4gNdB1sHMYPSuChe91KXzrqcsK6aOClL3pHn1sfCOiOiOv3Wo6u2XPlE+tXdSWBbfep+euZitpYrnML4FblwNunB5G3HFdv1eKeiPNli3N6FJrgCPBarfh+zSS+Mt19zPFcncNctPhGIXNdbpKXEdkWkbtxW/sUolxnLqze8WXltb2EcdoRnGDivMZ7Tz5DKeR1rR1Oe7lumSSQsueBVeeKZUCI33quj7r1Mak3J2OfvJ3W6jt4Oh4NdBpkUUAUv8A6yqUGh3B1GKZ87c5NSaxN9lv0SPjFd8tV7pyOVtBmtlnuy5+9WBJZ3O7z8HFdRbKt5dBplyCO9JqESpJ5afc9KVOXLuVTTctDh54pjJkg10eh+HrvUiixITzViz0wXl2EAwAa9S0DUtE0C3RZrcGVRyaxxOLcY2itT6zBqdJc0mXfD/hR4IY18v5uM1614d8MfZkWYoMmuI0v4i+Ho5l3246+tek6Z8RNAu4FjhRVOPWvm5UpyvKZ0VcUp6Im1rclvtXsK8b8UeY0jZr2HUtRs7qImN15968r8TwMzsyHivKV1PU3oRujz6wgJ1mMn1r0L+2LXSkDysBgVwcb/Zr0TP0U1ja3qM2oXxVHPl+levGg6zTZTXs9zodW+IN5d6oYLSU+SeOtZerb72y82R8sayIdI48xH2tTJb9rQmO4kDqO2a7/Y2a9mefVqRvcrf2d+63HtWJf3Yg3Rwt83SptX11ni8u0OyuRklufN8yVycnmvZw2Hk1zSOH67BS5ScM7zFj61pw3LxqMGpbe1jngDouCBzUEiDdsA5rpm1flPo8K+aHN0LT3QniKyHmus8IBY7Rl7k1wjxPGfm5ruvCSk2uT1rgxulE45VoOrypHWazGT4clOO1eRsuCfXNeyawCPC8w74rxpydxz61z4BOzPYopbnsfwC/5HqEf7JopPgD/wAj1D9DRXvReh85in+8Z4uGr1TwiufDN03tXlGcnivVfBzf8UxdDPOK8jGL3D38TK5g6yf+JXJ+NcnYWSy2bSEDOe9drqMW7TZMjjmuGnvvs9k8KcHNGCk3HlXc+VrtQqKcuhIjJbTfvCNo96g1jU1a1VYm4Fc5LPPI5bcaYWkcANnFe1GhrdnNisy9rHliaenhbpguMmtWawKR5CkVU0Z1jcEJmuuLxXtvtChSBXPVlyzseNGL3ucalxd28h8tiKvxa7eR4852xUksKrdhcd6dqMCHbtUDip5oPRo1hOSe4ja9E7hucivQ/C9wLqy8zPyj1ryiS3AccAV2WlX32bRXiR8MR2rixuGjOn7p6uExD57Nnop8S2eknkjI9Kybrx9fahceRZTsoPvXAJNLcy4kfOT3rbtdMiRRP56qa4I4SNJXauz0nV5nubOqjVZbITSzFs+9cylpc3LEFjkepq5e6yltF5bTbwPeuc1DxQrReXANrDuK6sPRnPZHNUqKGtzSmhayyWYcehrJuNQ+0SgE5xWEdVnlk+dyQfU1aikAIbrmvQWHcNWeXLFtPc6zTYROAAOa1nstg2yjL9qp+G7iFiEbAzXXXUEEUe8uG4rhqe69CnKNRXZz1pF5Vwu+tCfUYbhvsC4JPFcxq2pNFdhox8o9KXQmN1q6zO2Bmq5W1zM4m1F2Ran02RLposcDmrWmSw2N0PNGQK39UjjK5jwTjqK5mWYW7biu41ik5Cb1OxuZU1SzCW5AOO9cJqthPp8hdyCD6VZF7JEhlWQrnsDWBqmvM52yZIHrW1Oi29DVSRbtpHZgEJrTZ5o9vlEgmuesNWiIJIAxVpfEsQfBUHFbOjJMiVmdBFbXt4uHJOakHha6fseapWXi+GIglK3E8eWwGfLFc0ozT2BUr9SGHwvqcRBhJH41rWsHiO0IAmYKPeqafEG3U/6upG+IdqR/q6mUOZaxOmEpQ05jp7fVtXhQedKxq/8A27e7MiRs159J46t5OiCmx+OoQceWK5nh/wC6dKxHS51t/da3dg+RMw/GsJ9O1+ckTSkg+9V08ewLn5KRvHkLfw040+X7JnObl9ory+Dr2V955/GnDwfc7chTxVmLxzDjkVaj8fWqKVKA5rbmla1jkdN3vzGYNB1S2OYGZSPetXTj4ht3DSTOQPenf8JnaSj7oFNXxpaW3LIGrCS5tLHRGUl9o6i28RXkICyO+asN4omJ+89cTP47spOVhUH6U1fHFnsGYVz9Kwlhm+h1xrW3Z258SXDD5WepINfus5LtXCf8J5ZLx5K/lS/8Jzat0iAqPqj7DeIXc9IHiiWNeWaj/hMnXu/5V5t/wnFuG5iBqUePLIjm3X8quOGa1sZ/WEeinxwB13n8KQ+OwFwPM/KvP4vH2n/xWyH8Ktf8LA0rGDaJ+Va+x8g9uu52Q8cSFuDJ+VUrrxrc+ZwZPyrlz8QdLHS1T8qYfHumNybVPyo9j5D9su511v40uByzSflU0vj51XG5/wAq4w+O9M2cWyD8KzZfGdi8hPkLj6VPsX0Qe3Xc9BTxxLIchn/Kpv8AhMZHHJf8q4O38ZaegGYE/KpZPHFh2gX8qn2T7D9uu52p8ZPGOr/lUEnjpyesn5Vxw8e6eODbIfwqKTxnp8hyLdB+FJ0X2H7ddzsz42lxwZPypo8ZyjkmT8q45PGenpwbdD+FSN4303Yf9HT8qPYvsHtl3OxTxy44y/5Up8dsD1f8q4T/AITbTy//AB7p+VD+NNP/AOfdPyp+xfYPbLuehp48bA5f8qmXx7n72/8AKvOI/G+njrbp+VTN4504JxbJ+VWqL7CdbzO6l8b7+UZx+FMHxBkh+Us/5V5tP40tGbKQr+VPTxtYmIhrdM/Sq9g+xPtvM7+fx/I/Ku/5UyLx2T94yE/SvOh4wtN+fIXH0q3D4z08cm3T8ql0H2KVbzO/bxszdC/5UReOJFf7z4+lcJL41sGGFt1H4VEvi60J/wBSv5VDovsV7bzPTR45c9Gf8qD4zmbo715yvjC0UY8lfyp48ZWn/PJfypeyfYPbrud+fF8+eXej/hMnCkFmzXAN4wtSP9Uv5VCfF1qT/qh+VHsn2D267nfDxfKpyzvRJ478s4PmflXCL4qtA4JjXH0q8PGulgANaofwpeyfYft13OrHj5SORJ+VCeOd7YBfH0rkZvGultGQtqgP0qjH4xsEbJgX8qFRfYTrruehN45CDHz/AJVA3jWRuQz/AJVxTeONOI/49k/Kq7+NbI9IF/KtPYvsR9Y8ztH8ZSOdu5/ypj+ILhl3I7VwreMLTdxCv5VMnjK1/wCeQp+xfYPb+Z2Ufim4HEhc49qZceI55hti8wH6VzcfjnT0+9boT9KlHxA00MMWqflR7B9he3fcS+uddmf5HfBrNk0zU7kfvixJrVl+IOny9LdR+FQnx3ZLz5Qq403H7JjUm5K3MZQ8MXTH7rUP4cu4eVVga3YfH9iBnyRRN8QbBxjyBWnvdjC1upk21pr1swaJ3AFdDY6trEJCzSOcVmnx9ZAf6kU0fECxH/Luv5U3TjLeJpTlJfaO3i8TSpEBJvJHtVK88U3swKwM4P0rmB8QtPxzbr+VRjx/p+7P2dfyrn+rWd7HRLEWVrlm6ufEd03yTPtNUX0bVZxm4ZmP1qZ/iBZDgRAUz/hO7VjwlbKCX2TknKU38RRk8NTFCSDWXcWN5agpHkVvS+N7f7oSsqfxNbzy5KDFb69ESqKe7GW920MWyU/OKZLqMkreUWO2si61iJrokAAVRudfjQ7ETJrVYdzQ2ox2OrtVjkcEgHFdDLrNotkLdFIcDHSuW0BjdYkf5R1ramkjbMYjGR3x1rglCUJ6k819jNTDSySS8g9KpxXBOpRxuCQWrSFq3mcnANaB0yKJPPYDI5rZJN3QXsaN/wCRbWUbBRuI7V59dIbrWVdgSua6K81VWtJNxzs4Fc/Zaisl35nl5ANapyirkSlF6WOol09DZ+ZbKFbFYrQvuKy8tXSqRcWv2kNsXHSuZ1G/ijkIUjNEanNojtoThT1aKj366dMSDg08XR1PlXGT6muU1HUd8zA1kf2jPDJujcgexruhhVJXZu8xWx30lpPHyrH8DW7oB1H5zHKV2+prh9M8TBF2zDd9a6Cy12OWTbG/l7vQ1w4ijOOljpo1oT1OsfxhqWlThbmdmUHsa2V8a2urQ7A3zEd65OXTILmLzHuVYkZ5NYdxbNbP+5fp6VwPDQmtrM7fa8uzOu1e4SCyklJyPauC/wCEptFmKEHdmtc6hu0aaCU7mI4JrhXszJcEKBkmu7A4WKTUzz8djH0Nu58R3LuRbuQPaseS9vLmb945Oa1tK04GcRuMnFNubHyNQ6YGa9BckHy2PFVWUldsSx0yS7B4PA71n3sAilaNh92u+t44JNMQIQjAc4rjde2lmRPvDvVRb57I5ZVGmRaNdhVkVm4HrVhHjmuCVI4NcurSQkhSRmljnmjkyGPNbTw/Nqj3sDmnsUoyPQEskltC7AEgV0HhULFaNkd64jTNSkW32vk16D4VImsWbbXg5hGUKVmd8a8a9XmibusMX8MzEeleOyffP1r17WzjQpUBxxXkE3yyEZ70ZfrE+mw6tE9j+AP/ACPUP+6aKT4AH/iuof8AdNFe/FaHzWKf71ni5wvA5r0vwhJjQbgZ7V5nXpPhKPfo0wHXFeTi9IHv4l2Haky/2PJ8vrXmclqbgNgjrXtNnoa6nam2mO0N61ag+Fmnxpnzge/WubC4mEFqfJ46lKrKyPBRp204OKhubZEQAYr6Bl+F2nbdxmX86w9Q+F1gIyyTg/jXf/acL2bPGeCnF2PH9OnW2kBKh66a3fcV8rnf1A7VeuPBENlIcSZx71NpOkrbSEuc+mamriqclzRZaw84LUq6jpPkrDPvyW5xWddqTIoZdtdPqKlinotYuoBrhwVXGKinLn1FKm7GLfxqoBWs3+0HgBXdx6V0Mlh58Jyeapx+GTcPhsjNdsZQ2kyqVGd7oyU1sqeFwaiuNcvWUhJio9M119v4AjkAJb9atp8OIHbBf9aX1nDRdjpnSqpXPM3urqUkvLn8aYiuzc8167F8LrcjO/8AWr0fwttVAJcfnV/X6K+EwlQqyPGWgYYIqzbzbVwxBr2ofCuxdP8AWj86zbr4V20QYpIPzqVjaU9GzF4Wo+h55YXzRvlHwfrW5/wkUzKLd2JJ4zmrcvgX7ISVJOKzm0CVboMQRispTot3uXHD1FoVL3U44Y2hkQOzdG9Kg07V/LmCocGuhk8GjUE84tggVnt4O+xyeZuPFP21HltfUp4Se52Vlfb9PSSU7iaQaULhjcMfkPasdJDFp6QA8rWza6ozWQt8dutcN0tETySWljm9Wt3gY7HyPSuWvAswIOFIrup4BLI27vVeDwemozE7sZrejWjD4iXSnLZHnCs6kqrYFWIIWY5Jr123+FVo4BaQD8a1IfhTYqmfNH511yx1K1kzP6rUZ44kW0dRSs+04yK9hb4Y2QOBKPzqM/Cyzc/60fnWUcTTb1ZSw1RHkG/I+8KM8dRXsH/CqLL/AJ7AfjTJPhZZouRMPzqnXpdxfV6rPIwSBndQkuG5xXqR+GtuOBIPzpI/hjAzff8A1pe3pPqP6tNHmhbjIYVA8jA160Phfbgf6z9aZJ8NIRj5qaq0+5Psap5UZG7Nigu/XdXp0vw2gH8f61F/wryEHhqf1ikgWHqs84FzKo+/ini5dx8zZr0b/hXMLDlsfjSL8OYVHD/rUurSKeGqnnann7wqTzT0r0Jfh1Hu+9+tWYvhzC52lqzdel3MvY1UeacHncKfuAxhhXpEnw0iB4f9aRfhrEOsn61SrUn1BUap5/uVU5INR+YCeMV6UfhlHs3bzj61CPhzGp4ar9pStuW6NQ88DADtTGbjqK9Ek+HqhsBqafh0COpqfaU+5PsKh51uz3FKCQMZr0NPh0u/Ganb4dKF60e2pdw+r1DzgMSOooPrur0M/D1B/FTh8PUI+9U+1p9w+r1DzyNznlhQ8hJ4NehL8O0z96pYvh3E2fm/Wjnp9x+wqHmu4ZGTT/Mx/EK9El+HcIPDfrUD/D+LHD/rVc9PuHsKhwDyZ/iFRF2x96vQB8PUI4bP40L8Pxu25o56fcPYVDzzzCpzml8wkZzXoj/DxCOtLH8O42+XdR7Sn3H7CoeceZ/tUscxclWOK9GHw2Qt96lPw3QnrjFHtafcl0ap5w2UOc7hR5oPoK9M/wCFeR4wWqKX4cRKMhqftafcFRqnnYlU8cUoOTwa7xfh4ufvVMPAKL3pOpT7j9jVOA2n1qRW2rya77/hBFPQmh/APy9TUOpT7h7KqcL5o2gkjNNaXA4Nd5H8Pgw5Y08fD1VPJ4p89LuL2NU8+85scVH57Zr0T/hAUjPJ60h8AKBn1pe0pD9hVPPxMx/ipS5Zh81d0PAAB605fAYU9aPaU+4ewqnCFuMbhTD0+9XcS+Bgrjk01vA+RgE0+en3J9jUOGYDH36YDg/eFd2vgJz61Ivw+PvT9pT7l+xqHn7N6UwyMO9eiH4fjvmg/D4EUva0+4exqHnJkYd806N8t81ehH4foOc0v/CAo4wTirVWn3J9nV7HBOQT8rCmEnGCwr0Bfh6inh8/jU3/AAruNhktim61KJPsqrPO0OF++KDIM9RXoR+HsSj7/wCtNX4exE/f/Wkq1ORUcNVPPVbc3WnMVHcV6H/wr6NT96o2+HysfvVLqQXUqVCp0POTkk/NURYg/er0sfD1CMbqP+FcIf4qar0+5McPU6nmkkhbHzU6Itu/1lejP8NkHO6mL8O48/e/WtPbUkty3QqI4RnG7lqaWz0avQf+FdRls7/1qxF8OICRmT9ayeJpPqZ+yqs8tlRyc7qbawI1zmVgRXrj/Da1EefMH51k33w/ggj3xy8/WmsVTXU0jQqdTG0+6kk2wRIYwP4hXX6dEl2AjfKU6t61jxWS2cYjC8jvV6CdoEJXjNcNecamxslKPQu6wIrfygjjIPNUNZ1dI7QIrAfLWdfSyzPkknmsu8tZLohcnmooWhuyuWUuhh3OslS6HkN71oaBqVu0yxPGOT1q9beBheqXY4NTf8IW+nN5qE5HNd86tCUbX1LhhJ/FYs6trAtGNpC3y47Vwl7fyfa9xbIrprjR7m5ufMZW9KWPwU95ICwIzUUalGD1ZnVw1R7HCTOZ5i3Sg2+R2Nenw/DaIjluatH4cwxoCW/Wu763S+yzFYab0seTGAqODTRLcRHKSYIr1hvh1Ay53/rVCX4exhiA1L65S+0yo0aqZwVvruow8NcMw9M1fHiKTbiQZP1rpZPAC5qtc+BgjDBqZYjD9TuhSqpXMJdYedvKVMBu9aVnGFYMRuNL/wAI+LNhxmtK1tQuDWbqwfwHLNzfxIl0oY1gSFeMdKvnTV1HVGXdsqrG7W9yJFWr6TtCftQ+8a5Kk9bhGKcbGJePPZXstorHanesDUXXlt4Ymuynt1vyZW4ZqoxeEFu5zubg1pTxMYv3jJ4aW6OBb52q7b2XmYOK9Gh+G8DEEv8ArW/ZfD2ziC7pB+ddf12numZqjNvY80t7by4cMuK9L8EwA6Q7YzitOTwHZSJgSAfjWlpulQ6JaNbRsGLV42YYmFWFkevgKU1U1MHxG5XSpcccdK8klO5ifevVPFTMthJkY4ryeR85I9a1wC9w+2oysrHs/wCz9z46hH+yaKb+z8CPHELf7Jor3I7HzOJf7xnjIfiu/wDBWp29uPKuHCK3XNeecqcGpkuJYzhWK1xYjD88eU+lnaZ9Fpe6AEG29UcdqsQanopYK2o4X6186rqFyq485vzpV1G56eew/GvIjlSb3Of6qpO59HSXnh+T5TqmB9ayp5tBDkDU8r9a8GOoXWcee351G99dHjzm/Oh5SubcJ4WKfMevap/YW0sl+GP1rm3urEMfKnBxXnU13ckY81j+NRR3k0YOXPNdkctSW552Jp8y2O/k1C3nBXeMrUlskEsTEkVwVvcvlm3GtOy1WREIJrZYfl0R4zpOxtu8UFyFZsDNaEN1ZB13SgVxV5fGZ/MDcis83czP941P1Vy6nVh4O+x7Vp9xpEigSXYX8a24f+EeBBbUB+deBR3s6jiUipRf3JP+ub865JZbd3ue1GkmtUfRcUvhzA/4mI/OrrSeGDEB/agB+tfNf9oXSjidvzp/9oXZH+vb86zeWJfaNVh49j6N8zw2o41T9agafw4Tg6kD+NfPP2+8P/Ldvzp/2u4OMzt+dX/ZyjtIr6ul0Pf5IvC7jJ1BSazZrPwxI+77aorxU3lzjidvzqNr266ec351P1D+8aRwsZdD2aT/AIR6D5Y74EfWuf1K40lmIS5BFeZm4uSeZW/Oo5JJtv8ArCauGXpO/MY1aFtEjrZJNPEpAnGKlintIfmEoxXB7pScljTmupymzJxXZ9VXRnkyw7vsd39ptZJBmQBT3rstCfREVWe9AJ6814mtzPjGTViO6uYzkSmpng1JbnVSwz7H0iJvDrKP+Jlj8atRy+HNnOqfrXzet/ckf69vzp41G6Ax57fnXnvLNb3PQjhlbY+iifDRbnVf1qdZPDCnnVR+dfNv9oXZP+vb86Gvrsni4b86f9mX+0N4SPY+jpJvDW7jVePrSb/DTDB1T9a+cRe3eeZ2/On/AG66A/4+G/Oj+zUvtD+pRa2PpGKPwueTqg/OrCN4VQ/8hQfnXzQup3gH+vb86jOpXhb/AF7fnT/s/wAzN4CJ9NF/C4ORqgP401rjwzwP7RX86+aP7TvP+e7fnSf2nek/69vzpf2d/eKWCiuh9LuPCz9dTA/GkWHwpuB/tQfnXzb/AGjdn/l4b86X+0rwc+e351X1K3Uf1OPY+j508LBeNTH51Vjfw2px/aAI+tfPR1O7brO350q6hdAf69vzqfqL7lfVE+h9JRDwsxG7UwPxqwo8KA/8hNfzr5l/tK7DcTt+dIdVven2hvzo/s1P7QfUovofTxPhI/8AMUX86r3cvhYbdmpg496+Z/7SveouG/Ok/tC9b707fnR/ZiX2iXgI9j6fF74XaAKNRXOPWoYpvDG47tRUfjXzKNRvUP8Ar2/OnHU7w/8ALdvzo/s+32ifqMex9P8AmeFGbP8AaS/nUyv4S286kv518urqd5j/AI+G/OmnVL7GPPb86TwD7j+oR7H0+ZfCYfI1JfzqXzvCbL/yEl/OvlxdSvMc3DfnUg1K72/8fDfnWby9/wAw1gI9j6advCn/AEEl/OkB8LBeNRX86+Zjqd5/z3b86cuq3gHM7fnVrL33H9Qj2PpIv4Yyf+Jiv50sR8Lpn/iZDn3r5q/tW7yf37fnSHVbztO351TwHmJ4CPY+kZm8LrwNSBz71XH/AAi6nb/aQ596+czqV43Jnb86YdRvOvnt+dCwHmL6hHsfTMC+FIx/yElP409n8K7sjUVr5k/tS+/57t+dJ/al6P8Alu350/qHmS8DHsfTbnwuUyNRX86rh/DSHI1Bfzr5sGtXo489sfWl/te8P/LZvzpPAPuL6jE+mYZPDLtzqC/nVvPhQqf+JkufrXy8NYvF6Tt+dOOsXpGRO350vqD7lLAx7H0oP+EYLHOorj61WdvDXnhRqIIPvXzp/a17/wA9m/Oozqt6Gz5zfnR9Q8yvqMex9NmPwsqD/iYr+dREeF8/8hFfzr5s/tq9xzO3503+170n/Xt+dP6h5g8FHsfTcQ8KAjOor+dWz/wiPl/8hJfzr5ZOrXvadvzpw1e9K4+0N+dL6h5k/Uo9j6iUeEv+gkv51FcHwrtwupL+dfMa6tfD/lu351J/al2etw351P1DzGsvi+h9G3UnhjCBdQX86lL+FzEn/EwX86+bDqN0f+W7fnSf2ne9POb86X1DzNFl8ex9Kn/hFSR/xMV/Okk/4RXzF/4mK/nXzaNTvMZM7fnULaredfPb86f1DzE8vj2PpWVPCjHP9or+dEcXhQHJ1Ffzr5m/te9z/r2/OpF1e87zt+dV9Qfcy+oRPp8HwoB/yEEoL+FR01Ba+YzrF3j/AI+G/Omf2vef892/Oh4DzBZfE+mJJPC2eNQWmiXwuP8Al/X86+aTqt4f+W7fnR/al7/z2b86n+z/ADLWXx7H0iT4Y5I1Bfzpqr4ZkbD6go/GvnL+1LtR/r2/Ok/ta8/57t+dNYDzD6hHsfShi8KRsMamp/GnsPCrEf8AEyX86+Zjqt6f+W7fnSrqt7/z3b86p4C/UPqEX0PpJ4vCpP8AyE1/OiOLwoDzqa/nXzYdUvS3+vb86X+0rzH+vb86ccFy9RPCJaWPp5bXwiy5/tRfzqCWLwqmQupKfxr5qGr3yr/x8N+dJ/a963Bnb86p4RvqSsBHex9HQjwwZDnUV/OpnfwshGNRX86+a/7Uu1GRO351H/at4x5nb86y/s7zG8BE+m8+FnXB1Ffzpn2fwn1/tNfzr5p/ta8H/LdvzpTq15j/AF7fnT+ovuZ/Ul2PpJofCoBxqY/OoGHhleRqQ/OvnH+1r3H+vb86P7Uuyv8Ar2/OhZbf7RtHAx7H0UzeGpBtbUwB9azL238OBSV1IMPrXg39o3fedvzpr6ldsu0zNj61DyrX4iZ4KPRHoWoS6aLgrFOCM9aryPapEGMgxXnP2u4MmSxqxc6lO8CoCeK7IYHl0uefPCNbI7IXNpIxXzBitjTbXRnYNNdAV5Ql3cA5yasx3t12ciqng7rculgtb2PfbGHw4ibjfKMVPKfDksmw3q7a8ES/uwMea2PrTvt90OfObP1rj/s/Xc71h+lj6Ci07wjgZv0q5HYeEkGRqKV84/2neg5E7fnR/a96D/r2/Oh5bzfaJdDyPo5ofCytn+0l/Oo5x4XePaNSH5185HVb5mP75vzo/tC8/wCe7fnSWWW+0L6olrY+g9nhpV/5CQ/Oo0i8NEsf7QH518/nUbw/8tm/OnHUbtRxM351f9l828glhl2PcbkeH1J23oNZsw0Nwf8ATBXjjajdN1lP51E+oXQ/5aH86ay3X4iJU1FWsej38WkE4juQxrGKW6y7EfJriDf3AfdvJxVq31KQSCVzzXdTwnJHc8XEUtdEd3LHbQ2RkZhu9Ky5LyIR8sMVjXmqyTWpYHisaa+kMWAaccO5bnm/V3c7iCe2AV2lABrq9JfSJApluwv414r9umaMLuIxVmC/uV4EhFKrgFOO56+GpaWaPpK3HhsxjOogH61MI/DROTqgGPevnEandr0mb86d/at5/wA92/OuBZV/ePTWHgtT6NaXw6DhdTz+NZ91daHDMHS+DY968C/tS6H/AC3b86DqVyy/64k/WpllXmEKajK6R3/jDWLe4heKBwwPpXmmODn1qV7qWQfOxNV92WA9a9fD0PZx5UdilGOrPaP2fWY+PIVI42nmiui+AehTR65Df7Dt29aK9GK0PlsTJOozjfGXwpv9KbfbwMFA7CvL7uxubOfy5o33D/Zr778axobZ8op49K+ZfE0UX9pH92vX0pNHVHGTPFyGB+aOT/vmmnfnIjfH+7XpcsUWP9Wv5U1IovKP7tfyqOVHVHGzPNsv/wA83/75pTv/AOecn/fNej+VF/zzX8qXyos/6tfypqKCWNqHmbIx/wCWb/8AfNRNE/8Azzk/75r1Hyov+ea/lTWii/55r+VXY5J4qctGeYIroD+7k/75pyGQKR5cn/fNektFFj/Vr+VHlRf881/KjlOZ1WeaBZMHMcn/AHzQI3/55yf9816aIosf6tfypfKi/wCea/lU2Nqddnmqxv8A88n/AO+akCN/zzf/AL5r0cRRY/1a/lTvKi/55r+VHKjsWJkeb7G/55v/AN804Bv+eb/9816N5UX/ADzX8qBFHn/Vr+VS4ItYuaPPcNj/AFb/APfNHzf883/75r0byov+ea/lTfKj/wCea/lSdJIf12ozz0bsf6t/++aPn/55v/3zXogij/55r+VKIo8f6tfypezTNI46psedfP8A883/AO+aRg5H+rf/AL5r0cxR/wDPNfyoEUef9Wv5U1BFPGzR5mY3J5jf/vmk8o/883/75r0wxRf881/Kk8qL/nmv5U+RIxeMnfY82WM/883/AO+aeEb/AJ5v/wB816MIos/6tfyp3lR/881/KnyouONn2POMMP8Alm//AHzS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';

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
      '.rn-papel{position:relative;container-type:inline-size;color:#4a2b12}',
      '.rn-papel>img{display:block;width:100%;height:auto;border-radius:8px}',
      '.rn-texto{position:absolute;left:22%;right:22%;top:28.5%;height:48%;justify-content:flex-start!important;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Fraunces,Georgia,serif}',
      '.rn-texto p{margin:0;font-size:1.9cqw;line-height:1.2}',
      '.rn-texto .rn-selo{font-size:1.4cqw;letter-spacing:.2em;opacity:.75}',
      '.rn-texto .rn-titulo{font-size:3.2cqw;font-weight:700;color:#8c1c1c}',
      '.rn-texto .rn-nome{font-family:"Great Vibes",cursive;font-size:6.2cqw;line-height:1;color:#1f4d36;min-width:80%;border-bottom:1px solid rgba(74,43,18,.3);white-space:nowrap}',
      '.recebe.rn-recebe .rn-texto ul{display:grid;grid-template-columns:1fr 1fr;column-gap:2cqw;width:100%;margin:.6cqw 0;padding:0}',
      '.recebe.rn-recebe .rn-texto ul li{display:block;padding:0;border:0;margin:0;font-size:1.7cqw;line-height:1.2;color:inherit;text-align:left}',
      '.rn-texto li::before{content:"★ ";color:#b8860b}',
      '.rn-texto .rn-missao{color:#8c1c1c;font-weight:700;font-size:1.7cqw}',
      '.rn-texto .rn-ass{display:flex;justify-content:space-between;width:80%;margin-top:.8cqw;font-family:"Great Vibes",cursive;font-size:2.6cqw}',
      '.rn-ass span{border-top:1px solid rgba(74,43,18,.35);padding:0 2cqw}',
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

  
  // ---------- pedido do vídeo personalizado (sistema de acompanhamento) ----------
  var NOEL_API = 'https://recado-noel-nu.vercel.app/api/pedido';
  var NOEL_REMETENTE = { 'Mamãe': 'mamae', 'Papai': 'papai', 'Mamãe e Papai': 'mamae-papai', 'Vovó': 'vovo-a', 'Vovô': 'vovo-o',
    'Vovó e Vovô': 'vovos', 'Bisa': 'bisa', 'Dinda': 'dinda', 'Dindo': 'dindo', 'Titia': 'tia', 'Titio': 'tio',
    'Irmão': 'irmao', 'Irmã': 'irma', 'A família toda': 'familia' };
  var NOEL_ORGULHO = { 'Aprendeu a ler': 'ler', 'Escreve o próprio nome': 'nome', 'Aprendeu a andar de bicicleta': 'bicicleta',
    'Aprendeu a nadar': 'nadar', 'Deu tchau pra chupeta': 'chupeta', 'Largou a fralda': 'fralda', 'Dormiu no próprio quarto': 'dormir',
    'Foi muito bem na escola': 'escola', 'A professora elogiou': 'elogio', 'Guardou os brinquedos': 'guardar', 'Ajudou em casa': 'ajudar',
    'Dividiu os brinquedos': 'dividir', 'Comeu frutas e verduras': 'comer', 'Cuidou do irmãozinho ou irmãzinha': 'irmao',
    'Teve coragem no médico': 'medico', 'Falou obrigado e por favor': 'educado', 'Fez novos amigos': 'amigos', 'Deu carinho aos avós': 'carinho',
    'Aprendeu a amarrar o tênis': 'cadarco', 'Aprendeu a contar': 'contas' };
  var NOEL_HOBBY = { 'jogar bola': 'bola', 'desenhar': 'desenho', 'dançar': 'danca', 'brincar de boneca': 'bonecas',
    'andar de bicicleta': 'bike', 'montar bloquinhos': 'blocos', 'brincar na piscina': 'agua', 'cantar': 'musica', 'ouvir historinhas': 'historias' };
  var NOEL_TRAVESSURA = { 'deixa os brinquedos espalhados pela casa': 'bagunca', 'demora pra ir dormir': 'cama',
    'enrola na hora do banho': 'banho', 'faz careta pra verdura': 'comida', 'não quer largar o celular': 'tela' };

  function montarPedidoNoel() {
    var orgulhos = [];
    d.orgulho.forEach(function (t) { var id = NOEL_ORGULHO[t]; if (id && orgulhos.indexOf(id) < 0) orgulhos.push(id); });
    var extras = [];
    if (NOEL_HOBBY[d.hobby]) extras.push('gostos_' + NOEL_HOBBY[d.hobby]);
    if (NOEL_TRAVESSURA[d.travessura]) extras.push('travessuras_' + NOEL_TRAVESSURA[d.travessura]);
    return {
      email: d.email, nome: d.nome, idade: Number(d.idade) || 0,
      // remetente digitado à mão ("Outro") não tem áudio gravado: usa "A família toda"
      remetente: NOEL_REMETENTE[d.remetente] || 'familia',
      orgulhos: orgulhos.slice(0, 4), extras: extras,
      responsavel: d.responsavel, whatsapp: d.whatsapp, cidade: d.cidade, recado: d.recado, fora: !!d.fora,
      remetenteOutro: d.remetente === 'outro' ? d.remetenteOutro : '',
      orgulhoOutro: d.orgulhoOutraOn ? d.orgulhoOutra : '',
      hobbyOutro: d.hobby === 'outro' ? d.hobbyOutro : '',
      travessuraOutra: d.travessura === 'outra' ? d.travessuraOutra : ''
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
  if (PLANILHA_URL.indexOf('https://') === 0) {
    try { fetch(PLANILHA_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify(dados) }); } catch (e) {}
  }
  // cria o pedido do vídeo e leva o token no checkout (?callback=), para a Cakto ligar o pagamento ao pedido
  try { localStorage.setItem('noel_email', d.email); } catch (e) {}
  try {
    fetch(NOEL_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify(montarPedidoNoel()) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.token) {
          destino += (destino.indexOf('?') >= 0 ? '&' : '?') + 'callback=' + encodeURIComponent(j.token);
          try { sessionStorage.setItem('rn-checkout', JSON.stringify({ t: Date.now(), url: destino })); } catch (e) {}
        }
      })
      .catch(function () {})
      .then(ir);
  } catch (e) { ir(); }
  setTimeout(ir, 4000);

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
