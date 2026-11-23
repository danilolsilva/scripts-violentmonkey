// ==UserScript==
// @name         YouTube – marcar onde parei (Ctrl+clique)
// @namespace    local.youtube-marcar-onde-parei
// @version      1.0.0
// @description  Ao abrir um vídeo da lista com Ctrl+clique (ou clique do meio), o card fica marcado com "Parei aqui"; os abertos antes ficam com "Aberto". As marcações ficam salvas.
// @homepageURL  https://github.com/danilolsilva/scripts-violentmonkey
// @supportURL   https://github.com/danilolsilva/scripts-violentmonkey/issues
// @updateURL    https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-marcar-onde-parei.user.js
// @downloadURL  https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-marcar-onde-parei.user.js
// @match        https://www.youtube.com/*
// @exclude      https://www.youtube.com/live_chat*
// @exclude      https://www.youtube.com/embed/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// ==/UserScript==

(() => {
  'use strict';

  const MAX_ABERTOS = 5000; // quantos vídeos "abertos" ficam guardados
  const CARD_SEL = [
    'yt-lockup-view-model',       // layout novo: abas do canal, início, barra lateral
    'ytd-rich-grid-media',
    'ytd-video-renderer',         // busca
    'ytd-grid-video-renderer',
    'ytd-compact-video-renderer',
    'ytd-playlist-video-renderer', // playlist
  ].join(',');
  const ID_RE = /^[\w-]{11}$/;

  // ---------------- Estado salvo ----------------
  let abertos = GM_getValue('abertos', {}); // videoId -> quando foi aberto (ms)
  let ultimos = GM_getValue('ultimos', {}); // lista -> videoId do último aberto nela ("Parei aqui")

  // Cada lista tem o seu "Parei aqui": a aba Ao vivo de um canal, a aba Vídeos, uma playlist...
  const listaAtual = () => {
    const u = new URL(location.href);
    const list = u.searchParams.get('list');
    return u.pathname.replace(/\/$/, '') + (list ? '?list=' + list : '');
  };

  function salvar() {
    const ids = Object.keys(abertos);
    if (ids.length > MAX_ABERTOS) {
      ids.sort((a, b) => abertos[a] - abertos[b]);
      for (const id of ids.slice(0, ids.length - MAX_ABERTOS)) delete abertos[id];
    }
    GM_setValue('abertos', abertos);
    GM_setValue('ultimos', ultimos);
  }

  // ---------------- Identificar o vídeo ----------------
  const idDoHref = (href) => {
    if (!href || !/\/watch\?/.test(href)) return null;
    const v = new URL(href, location.origin).searchParams.get('v');
    return v && ID_RE.test(v) ? v : null;
  };

  function idDoCard(card) {
    if (card.localName === 'yt-lockup-view-model') {
      const host = card.querySelector('[class*="content-id-"]');
      if (host) {
        for (const c of host.classList) {
          if (c.startsWith('content-id-')) { const id = c.slice(11); return ID_RE.test(id) ? id : null; }
        }
      }
    }
    const a = card.querySelector('a#thumbnail[href], a#video-title[href], a#video-title-link[href], a[href*="/watch?v="]');
    return a ? idDoHref(a.getAttribute('href')) : null;
  }

  // ---------------- Ctrl+clique / clique do meio ----------------
  function aoAbrir(e) {
    const novaAba = (e.type === 'click' && e.button === 0 && (e.ctrlKey || e.metaKey))
      || (e.type === 'auxclick' && e.button === 1);
    if (!novaAba) return;
    const a = e.target.closest && e.target.closest('a[href]');
    const card = a && a.closest(CARD_SEL);
    const id = card && idDoHref(a.getAttribute('href')); // só links de vídeo (não o do canal)
    if (!id) return;
    abertos[id] = Date.now();
    ultimos[listaAtual()] = id;
    salvar();
    pintar();
  }
  document.addEventListener('click', aoAbrir, true);
  document.addEventListener('auxclick', aoAbrir, true);

  // ---------------- Marcação visual ----------------
  GM_addStyle(`
    [data-ytm-parei] { position: relative; }
    [data-ytm-parei]::before {
      position: absolute; top: 6px; left: 6px; z-index: 10; pointer-events: none;
      padding: 3px 8px; border-radius: 4px;
      font: 500 12px/16px "Roboto", "Arial", sans-serif;
    }
    [data-ytm-parei="ultimo"] { outline: 3px solid #3ea6ff; outline-offset: 4px; border-radius: 14px; }
    [data-ytm-parei="ultimo"]::before { content: "▶ Parei aqui"; background: #3ea6ff; color: #0f0f0f; }
    [data-ytm-parei="aberto"]::before { content: "✓ Aberto"; background: rgba(0, 0, 0, .75); color: #fff; }
  `);

  function pintar() {
    const ultimo = ultimos[listaAtual()];
    for (const card of document.querySelectorAll(CARD_SEL)) {
      const id = idDoCard(card);
      const estado = !id ? '' : id === ultimo ? 'ultimo' : abertos[id] ? 'aberto' : '';
      if ((card.dataset.ytmParei || '') === estado) continue;
      if (estado) card.dataset.ytmParei = estado;
      else delete card.dataset.ytmParei;
    }
  }

  // O YouTube troca o conteúdo sem recarregar (e reaproveita os cards): repinta quando a página muda.
  let pendente = false;
  const agendar = () => {
    if (pendente) return;
    pendente = true;
    setTimeout(() => { pendente = false; pintar(); }, 250);
  };
  new MutationObserver(agendar).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['href'],
  });
  document.addEventListener('yt-navigate-finish', agendar);

  // Marcações feitas em outra aba do YouTube aparecem nesta também.
  GM_addValueChangeListener('abertos', (k, old, novo, remoto) => { if (remoto) { abertos = novo || {}; agendar(); } });
  GM_addValueChangeListener('ultimos', (k, old, novo, remoto) => { if (remoto) { ultimos = novo || {}; agendar(); } });

  // ---------------- Menu do Violentmonkey ----------------
  GM_registerMenuCommand('Ir até onde parei', async () => {
    const alvo = ultimos[listaAtual()];
    if (!alvo) return;
    // Vai rolando até o fim para o YouTube carregar mais vídeos, até achar o card.
    let semNovos = 0;
    for (let i = 0; i < 80 && semNovos < 3; i++) {
      pintar();
      const card = document.querySelector('[data-ytm-parei="ultimo"]');
      if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const antes = document.querySelectorAll(CARD_SEL).length;
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 1500));
      semNovos = document.querySelectorAll(CARD_SEL).length === antes ? semNovos + 1 : 0; // 3x sem novos = a lista acabou
    }
  });
  GM_registerMenuCommand('Tirar o "Parei aqui" desta lista', () => {
    delete ultimos[listaAtual()];
    salvar();
    pintar();
  });
  GM_registerMenuCommand('Limpar todas as marcações', () => {
    abertos = {};
    ultimos = {};
    salvar();
    pintar();
  });

  pintar();
})();
