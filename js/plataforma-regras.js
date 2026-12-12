// @ts-check
// Regras puras do convite para instalar e do botão de voltar à plataforma (CALC-PWA-01).
// Sem DOM: testadas em tests/plataforma.test.mjs.

/** Endereço da plataforma quando a calculadora não recebeu ?voltar=. */
export const PLATAFORMA_PADRAO = 'https://code.casillas.com.br/';

/** Dias que o convite fica escondido depois de "Agora não". */
export const DIAS_ADIADO = 14;

const ORIGENS_FIXAS = new Set([
  'https://code.casillas.com.br',
  'https://casillas.com.br',
  'https://www.casillas.com.br',
  'https://casillas-code.pages.dev'
]);
const PREVIA = /^https:\/\/[a-z0-9-]+\.casillas-code\.pages\.dev$/;

/**
 * Endereço de volta aceito: só a origem, e só se estiver na lista da plataforma Casillas.
 * Qualquer outro valor (golpe, erro de digitação) é ignorado.
 * @param {string | null | undefined} valor
 * @returns {string | null}
 */
export function origemPermitida(valor) {
  if (!valor) return null;
  let url;
  try { url = new URL(valor); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const origem = url.origin.toLowerCase();
  if (ORIGENS_FIXAS.has(origem) || PREVIA.test(origem)) return origem + '/';
  return null;
}

/**
 * Para onde o botão "Plataforma Casillas" leva.
 * @param {string | null | undefined} daUrl valor de ?voltar= desta abertura
 * @param {string | null | undefined} guardado valor guardado de aberturas anteriores
 */
export function enderecoPlataforma(daUrl, guardado) {
  return origemPermitida(daUrl) ?? origemPermitida(guardado) ?? PLATAFORMA_PADRAO;
}

/**
 * Qual convite mostrar.
 * @param {{ standalone: boolean, adiadoEm: number | null, agora: number, temPrompt: boolean, ios: boolean, jaInstalado: boolean }} s
 * @returns {'instalar' | 'ios' | 'ja-instalado' | null}
 */
export function conviteParaMostrar(s) {
  if (s.standalone) return null;
  if (s.adiadoEm !== null && Number.isFinite(s.adiadoEm) && s.agora - s.adiadoEm < DIAS_ADIADO * 86400000) return null;
  if (s.jaInstalado) return 'ja-instalado';
  if (s.temPrompt) return 'instalar';
  if (s.ios) return 'ios';
  return null;
}

/**
 * iPhone ou iPad (o iPad novo se apresenta como Mac com toque).
 * @param {string} userAgent
 * @param {string} platform
 * @param {number} toques
 */
export function ehIOS(userAgent, platform, toques) {
  return /iPad|iPhone|iPod/.test(userAgent) || (platform === 'MacIntel' && toques > 1);
}
