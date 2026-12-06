// ==UserScript==
// @name         YouTube – atalhos de velocidade (. , ;)
// @namespace    local.youtube-velocidade-atalhos
// @version      1.0.0
// @description  Com o vídeo tocando: "." acelera e "," desacelera de 1 em 1 (de 1x a 10x) e ";" volta ao normal. Com o vídeo pausado, "," e "." continuam voltando/avançando quadro a quadro.
// @homepageURL  https://github.com/danilolsilva/scripts-violentmonkey
// @supportURL   https://github.com/danilolsilva/scripts-violentmonkey/issues
// @updateURL    https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-velocidade-atalhos.user.js
// @downloadURL  https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-velocidade-atalhos.user.js
// @match        https://www.youtube.com/*
// @exclude      https://www.youtube.com/live_chat*
// @noframes
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ---------------- Configuração ----------------
  const MIN = 1;      // velocidade mínima com ","
  const MAX = 10;     // velocidade máxima com "." (o Chrome aceita até 16)
  const PASSO = 1;
  const MAX_YT = 4;   // maior velocidade que o player do YouTube aceita; acima disso, ajusta o <video> direto

  const editandoTexto = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  // Só age com um vídeo TOCANDO: pausado, o "," e o "." do YouTube voltam/avançam quadro a quadro.
  function videoTocando() {
    for (const v of document.querySelectorAll('#movie_player video, #shorts-player video')) {
      if (v.isConnected && !v.paused && !v.ended) return v;
    }
    return null;
  }

  function aplicar(video, rate) {
    const player = video.closest('#movie_player, #shorts-player');
    // Pela API do YouTube (até 4x), para o menu de velocidade dele continuar certo...
    try {
      if (player && typeof player.setPlaybackRate === 'function') player.setPlaybackRate(Math.min(rate, MAX_YT));
    } catch (e) { /* ignora */ }
    // ...e direto no vídeo, que é o que vale (e o único jeito de passar de 4x).
    video.playbackRate = rate;
    mostrar(player || video.parentElement, rate);
  }

  // ---------------- Aviso "3x" no player ----------------
  let aviso = null;
  let avisoTimer = 0;
  function mostrar(container, rate) {
    if (!container) return;
    if (!aviso) {
      aviso = document.createElement('div');
      Object.assign(aviso.style, {
        position: 'absolute', top: '12%', left: '50%', transform: 'translateX(-50%)', zIndex: '70',
        padding: '8px 16px', borderRadius: '8px', background: 'rgba(0, 0, 0, 0.65)', color: '#fff',
        font: '500 22px/28px "Roboto", "Arial", sans-serif', pointerEvents: 'none',
        opacity: '0', transition: 'opacity .2s',
      });
    }
    if (aviso.parentElement !== container) container.append(aviso);
    aviso.textContent = `${+rate.toFixed(2)}x` + (rate >= MAX ? ' (máx.)' : '');
    aviso.style.opacity = '1';
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { aviso.style.opacity = '0'; }, 900);
  }

  // ---------------- Atalhos ----------------
  // Escuta antes do YouTube (fase de captura na window) e, quando age, impede o atalho dele.
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key;
    if (k !== '.' && k !== ',' && k !== ';') return;
    if (k !== ';' && e.shiftKey) return; // Shift+, e Shift+. continuam sendo os do YouTube
    const alvo = e.composedPath ? e.composedPath()[0] : e.target;
    if (editandoTexto(alvo) || editandoTexto(document.activeElement)) return; // digitando comentário, busca etc.

    const video = videoTocando();
    if (!video) return;

    const atual = video.playbackRate;
    let novo;
    if (k === '.') novo = Math.min(MAX, Math.floor(atual + 1e-6) + PASSO);      // 1,25x → 2x → 3x ...
    else if (k === ',') novo = Math.max(MIN, Math.ceil(atual - 1e-6) - PASSO);  // 3x → 2x → 1x; 1,5x → 1x
    else novo = 1;

    e.preventDefault();
    e.stopImmediatePropagation();
    aplicar(video, novo);
  }, true);
})();
