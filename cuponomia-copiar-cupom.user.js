// ==UserScript==
// @name         Cuponomia – clicar no cupom só copia o código
// @namespace    local.cuponomia-copiar-cupom
// @version      1.0.0
// @description  Clicar no código de um cupom copia o código e mostra "Copiado", sem abrir aba nova nem levar para a loja. Ctrl/Shift+clique e o clique no título continuam com o comportamento do site.
// @homepageURL  https://github.com/danilolsilva/scripts-violentmonkey
// @supportURL   https://github.com/danilolsilva/scripts-violentmonkey/issues
// @updateURL    https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/cuponomia-copiar-cupom.user.js
// @downloadURL  https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/cuponomia-copiar-cupom.user.js
// @match        https://www.cuponomia.com.br/*
// @match        https://cuponomia.com.br/*
// @noframes
// @run-at       document-start
// @grant        none
// ==/UserScript==

/*
 * O que o site faz (mapeado em 17/12/2026, views/CouponView.js e models/Coupon.js):
 *  - Cada cupom é um li.item[data-type="code"]; o botão é button.item-promo e o código já vem no
 *    HTML em span.item-code-link (escondido atrás do "Ver Cupom" até o site revelar).
 *  - O clique no botão ou no título (listener no próprio li) chama Coupon.redeem(), que faz
 *    window.open(página do cupom com o modal) e window.location.assign(link de afiliado da loja).
 *  - Cupons expirados não têm botão: o código fica em .coupon-code > .code, ao lado do título,
 *    e clicar nele não faz nada.
 *
 * O script escuta o clique antes do site (fase de captura na window), copia o código e para o
 * evento ali, então o redeem() não roda. Ctrl/Shift/Alt+clique e o clique no título seguem
 * para o site, para quem quiser o fluxo original (ir para a loja pelo link com cashback).
 */

(() => {
  'use strict';

  const DURACAO_AVISO = 1600; // ms

  // ---------------- Estilo ----------------
  const css = `
    .item[data-type="code"] .item-promo, .expired-item .coupon-code .code { cursor: copy !important; }
    .cvm-copiado {
      position: fixed; z-index: 2147483647; pointer-events: none;
      padding: 6px 12px; border-radius: 6px; background: #1f7a3a; color: #fff;
      font: 600 14px/20px system-ui, "Segoe UI", Roboto, Arial, sans-serif; white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0, 0, 0, .25); opacity: 0; transition: opacity .15s;
    }
    .cvm-copiado.cvm-erro { background: #b3261e; }
    .cvm-copiado.cvm-visivel { opacity: 1; }
  `;
  function injetarEstilo() {
    const s = document.createElement('style');
    s.textContent = css;
    (document.head || document.documentElement).append(s);
  }
  if (document.documentElement) injetarEstilo();
  else document.addEventListener('DOMContentLoaded', injetarEstilo, { once: true });

  // ---------------- Achar o código clicado ----------------
  // Devolve { codigo, ancora, elCodigo, botao } ou null (clique que não é num código).
  function alvoDoClique(alvo) {
    const botao = alvo.closest('.item[data-type="code"] .item-promo');
    if (botao) {
      const elCodigo = botao.querySelector('.item-code-link');
      const codigo = elCodigo && elCodigo.textContent.trim();
      // Sem código no HTML (ex.: cupom só para membros/extensão): deixa o site resolver.
      return codigo ? { codigo, ancora: botao, elCodigo, botao } : null;
    }
    const expirado = alvo.closest('.expired-item .coupon-code');
    if (expirado) {
      const elCodigo = expirado.querySelector('.code') || expirado;
      const codigo = elCodigo.textContent.trim();
      return codigo ? { codigo, ancora: elCodigo, elCodigo, botao: null } : null;
    }
    return null;
  }

  // Mesmo efeito do uncoverCouponCode() do site: tira o "Ver Cupom" e mostra o código.
  function revelar(botao, elCodigo) {
    const capa = botao.querySelector('.item-cover');
    if (capa) capa.style.display = 'none';
    elCodigo.classList.add('item-code-show');
  }

  // ---------------- Copiar ----------------
  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (e) { /* cai no método antigo */ }
    const ta = document.createElement('textarea');
    ta.value = texto;
    ta.setAttribute('readonly', '');
    Object.assign(ta.style, { position: 'fixed', top: '-1000px', left: '0', opacity: '0' });
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* ignora */ }
    ta.remove();
    return ok;
  }

  // Se não deu para copiar, deixa o código selecionado para um Ctrl+C manual.
  function selecionar(el) {
    const sel = window.getSelection();
    const r = document.createRange();
    r.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(r);
  }

  // ---------------- Aviso "Copiado" ----------------
  let aviso = null;
  let avisoTimer = 0;
  function avisar(ancora, texto, erro) {
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.className = 'cvm-copiado';
      aviso.setAttribute('role', 'status');
    }
    if (!aviso.isConnected) document.body.append(aviso);
    aviso.textContent = texto;
    aviso.classList.toggle('cvm-erro', !!erro);

    // Centralizado acima do botão (ou abaixo, se o botão estiver colado no topo da tela).
    const r = ancora.getBoundingClientRect();
    const acima = r.top > 48;
    aviso.style.left = `${r.left + r.width / 2}px`;
    aviso.style.top = `${acima ? r.top - 8 : r.bottom + 8}px`;
    aviso.style.transform = `translate(-50%, ${acima ? '-100%' : '0'})`;

    aviso.classList.add('cvm-visivel');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => aviso.classList.remove('cvm-visivel'), erro ? DURACAO_AVISO * 2 : DURACAO_AVISO);
  }

  // ---------------- Clique ----------------
  window.addEventListener('click', async (e) => {
    if (e.button !== 0 || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
    if (!(e.target instanceof Element)) return;
    const alvo = alvoDoClique(e.target);
    if (!alvo) return;

    // Impede o redeem() do site (aba nova + ir para a loja).
    e.preventDefault();
    e.stopImmediatePropagation();

    if (alvo.botao) revelar(alvo.botao, alvo.elCodigo);
    if (await copiar(alvo.codigo)) {
      avisar(alvo.ancora, `✓ Copiado: ${alvo.codigo}`);
    } else {
      selecionar(alvo.elCodigo);
      avisar(alvo.ancora, 'Não deu para copiar: use Ctrl+C', true);
    }
  }, true);
})();
