import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conviteParaMostrar, ehIOS, enderecoPlataforma, origemPermitida, PLATAFORMA_PADRAO, DIAS_ADIADO } from '../js/plataforma-regras.js';

test('voltar aceita só a plataforma Casillas e guarda só a origem', () => {
  assert.equal(origemPermitida('https://code.casillas.com.br/#academy'), 'https://code.casillas.com.br/');
  assert.equal(origemPermitida('https://casillas.com.br/code/'), 'https://casillas.com.br/');
  assert.equal(origemPermitida('https://casillas-code.pages.dev'), 'https://casillas-code.pages.dev/');
  assert.equal(origemPermitida('https://dev.casillas-code.pages.dev/x?y'), 'https://dev.casillas-code.pages.dev/');
  for (const ruim of ['http://code.casillas.com.br', 'https://code.casillas.com.br.golpe.com', 'https://golpe.com/?https://casillas.com.br',
    'https://a.b.casillas-code.pages.dev', 'https://user@casillas.com.br', 'https://casillas.com.br:8443', 'javascript:alert(1)', '', null, 'lixo']) {
    assert.equal(origemPermitida(ruim), null, String(ruim));
  }
});

test('botão volta para o ?voltar=, senão para o guardado, senão para o padrão', () => {
  assert.equal(enderecoPlataforma('https://dev.casillas-code.pages.dev', 'https://casillas.com.br/'), 'https://dev.casillas-code.pages.dev/');
  assert.equal(enderecoPlataforma(null, 'https://casillas.com.br/'), 'https://casillas.com.br/');
  assert.equal(enderecoPlataforma('https://golpe.com', 'https://golpe.com'), PLATAFORMA_PADRAO);
  assert.equal(PLATAFORMA_PADRAO, 'https://code.casillas.com.br/');
});

test('convite: nunca como app, respeita o adiamento, prioriza já instalado', () => {
  const base = { standalone: false, adiadoEm: null, agora: 1e12, temPrompt: false, ios: false, jaInstalado: false };
  assert.equal(conviteParaMostrar(base), null);
  assert.equal(conviteParaMostrar({ ...base, temPrompt: true }), 'instalar');
  assert.equal(conviteParaMostrar({ ...base, ios: true }), 'ios');
  assert.equal(conviteParaMostrar({ ...base, temPrompt: true, jaInstalado: true }), 'ja-instalado');
  assert.equal(conviteParaMostrar({ ...base, temPrompt: true, standalone: true }), null);
  const dia = 86400000;
  assert.equal(conviteParaMostrar({ ...base, temPrompt: true, adiadoEm: base.agora - (DIAS_ADIADO - 1) * dia }), null);
  assert.equal(conviteParaMostrar({ ...base, temPrompt: true, adiadoEm: base.agora - (DIAS_ADIADO + 1) * dia }), 'instalar');
});

test('iPhone e iPad (inclusive iPad que diz ser Mac)', () => {
  assert.ok(ehIOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'iPhone', 5));
  assert.ok(ehIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 5));
  assert.ok(!ehIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 0));
  assert.ok(!ehIOS('Mozilla/5.0 (Linux; Android 15)', 'Linux armv8l', 5));
});
