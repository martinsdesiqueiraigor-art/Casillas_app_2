// @ts-check
// Convite para instalar o app e botão "Plataforma Casillas" (CALC-PWA-01).
import { conviteParaMostrar, ehIOS, enderecoPlataforma, origemPermitida } from './plataforma-regras.js';

const CHAVE_VOLTAR = 'cc.voltar';
const CHAVE_ADIADO = 'cc.instalar.adiado';

/** @param {string} chave */
function ler(chave) { try { return localStorage.getItem(chave); } catch { return null; } }
/** @param {string} chave @param {string} valor */
function gravar(chave, valor) { try { localStorage.setItem(chave, valor); } catch { /* modo privado */ } }

// ?voltar= é lido antes de tudo: se o login mandar para auth.html, o endereço já ficou guardado
(function guardarVoltar() {
  const url = new URL(location.href);
  const voltar = url.searchParams.get('voltar');
  if (voltar === null) return;
  const ok = origemPermitida(voltar);
  if (ok) gravar(CHAVE_VOLTAR, ok);
  url.searchParams.delete('voltar');
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
})();

function rodandoComoApp() {
  return matchMedia('(display-mode: standalone)').matches || /** @type {any} */ (navigator).standalone === true;
}

/** @type {any} */
let promptGuardado = null;
window.addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault();
  promptGuardado = ev;
  void avaliar();
});
window.addEventListener('appinstalled', () => {
  promptGuardado = null;
  fecharFaixa();
});

function abrirPlataforma() {
  const destino = enderecoPlataforma(null, ler(CHAVE_VOLTAR));
  if (rodandoComoApp()) window.open(destino, '_blank', 'noopener');
  else location.href = destino;
}

function fecharFaixa() {
  document.getElementById('install-banner')?.remove();
}

/**
 * @param {string} texto
 * @param {Array<{ rotulo: string, primario?: boolean, acao: () => void }>} botoes
 */
function mostrarFaixa(texto, botoes) {
  fecharFaixa();
  const faixa = document.createElement('div');
  faixa.id = 'install-banner';
  faixa.className = 'install-banner';
  faixa.setAttribute('role', 'dialog');
  faixa.setAttribute('aria-label', 'Instalar o app');
  const p = document.createElement('p');
  p.className = 'install-banner-text';
  p.textContent = texto;
  const acoes = document.createElement('div');
  acoes.className = 'install-banner-actions';
  for (const b of botoes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm ' + (b.primario ? 'btn-primary' : 'btn-outline');
    btn.textContent = b.rotulo;
    btn.addEventListener('click', b.acao);
    acoes.append(btn);
  }
  faixa.append(p, acoes);
  document.body.append(faixa);
}

function adiar() {
  gravar(CHAVE_ADIADO, String(Date.now()));
  fecharFaixa();
}

async function jaInstalado() {
  const nav = /** @type {any} */ (navigator);
  if (typeof nav.getInstalledRelatedApps !== 'function') return false;
  try { return (await nav.getInstalledRelatedApps()).length > 0; } catch { return false; }
}

let avaliando = false;
let pendente = false;
async function avaliar() {
  if (document.readyState === 'loading') return;
  if (avaliando) { pendente = true; return; }
  avaliando = true;
  try {
    const adiado = Number(ler(CHAVE_ADIADO));
    const convite = conviteParaMostrar({
      standalone: rodandoComoApp(),
      adiadoEm: adiado > 0 ? adiado : null,
      agora: Date.now(),
      temPrompt: promptGuardado !== null,
      ios: ehIOS(navigator.userAgent, navigator.platform, navigator.maxTouchPoints || 0),
      jaInstalado: await jaInstalado()
    });
    if (convite === 'instalar') {
      mostrarFaixa('Instale a Calculadora Casillas: abre direto pelo ícone e funciona sem internet.', [
        { rotulo: 'Agora não', acao: adiar },
        { rotulo: 'Instalar', primario: true, acao: async () => {
          const ev = promptGuardado;
          promptGuardado = null;
          fecharFaixa();
          if (!ev) return;
          ev.prompt();
          try { if ((await ev.userChoice).outcome !== 'accepted') gravar(CHAVE_ADIADO, String(Date.now())); } catch { /* ignora */ }
        } }
      ]);
    } else if (convite === 'ios') {
      mostrarFaixa('Para instalar no iPhone: toque em Compartilhar (quadrado com seta para cima) e depois em "Adicionar à Tela de Início".', [
        { rotulo: 'Entendi', primario: true, acao: adiar }
      ]);
    } else if (convite === 'ja-instalado') {
      mostrarFaixa('Você já tem o app Casillas. Abra pelo ícone na tela inicial.', [
        { rotulo: 'Entendi', primario: true, acao: adiar }
      ]);
    }
  } finally {
    avaliando = false;
    if (pendente) { pendente = false; void avaliar(); }
  }
}

function ligarBotoes() {
  document.getElementById('menu-plataforma')?.addEventListener('click', abrirPlataforma);
  document.getElementById('opt-plataforma')?.addEventListener('click', abrirPlataforma);
}

function iniciar() {
  ligarBotoes();
  void avaliar();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
else iniciar();
