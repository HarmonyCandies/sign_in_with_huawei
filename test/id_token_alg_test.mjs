import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ID_TOKEN_ALG_KEY,
  ID_TOKEN_ALG_LEGACY_KEY,
  ID_TOKEN_ALG_PS256,
  ID_TOKEN_ALG_RS256,
  mapIdTokenAlgorithm,
  resolveIdTokenAlgArg,
  resolveIdTokenSignAlgorithm,
} from './id_token_alg.mjs';

const pluginPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'ohos',
  'src',
  'main',
  'ets',
  'components',
  'plugin',
  'SignInWithHuaweiPlugin.ets',
);

describe('resolveIdTokenAlgArg (MethodChannel keys)', () => {
  it('reads the Dart key idTokenAlg', () => {
    assert.equal(resolveIdTokenAlgArg({ idTokenAlg: 'PS256' }), 'PS256');
    assert.equal(resolveIdTokenAlgArg({ idTokenAlg: 'RS256' }), 'RS256');
  });

  it('falls back to legacy idTokenSignAlgorithm', () => {
    assert.equal(resolveIdTokenAlgArg({ idTokenSignAlgorithm: 'PS256' }), 'PS256');
    assert.equal(resolveIdTokenAlgArg({ idTokenSignAlgorithm: 'RS256' }), 'RS256');
  });

  it('prefers idTokenAlg when both keys are present', () => {
    assert.equal(
      resolveIdTokenAlgArg({ idTokenAlg: 'PS256', idTokenSignAlgorithm: 'RS256' }),
      'PS256',
    );
  });

  it('returns undefined when the key is missing', () => {
    assert.equal(resolveIdTokenAlgArg({}), undefined);
    assert.equal(resolveIdTokenAlgArg(undefined), undefined);
    assert.equal(resolveIdTokenAlgArg({ forceLogin: true }), undefined);
  });
});

describe('mapIdTokenAlgorithm', () => {
  it('maps PS256 and RS256', () => {
    assert.equal(mapIdTokenAlgorithm('PS256'), ID_TOKEN_ALG_PS256);
    assert.equal(mapIdTokenAlgorithm('RS256'), ID_TOKEN_ALG_RS256);
  });

  it('defaults missing/undefined to PS256 (not RS256)', () => {
    assert.equal(mapIdTokenAlgorithm(undefined), ID_TOKEN_ALG_PS256);
    assert.equal(mapIdTokenAlgorithm(null), ID_TOKEN_ALG_PS256);
    assert.equal(mapIdTokenAlgorithm(''), ID_TOKEN_ALG_PS256);
  });
});

describe('resolveIdTokenSignAlgorithm (keys + mapIdTokenAlgorithm)', () => {
  it('yields PS256 when sending {idTokenAlg:"PS256"}', () => {
    assert.equal(resolveIdTokenSignAlgorithm({ idTokenAlg: 'PS256' }), 'PS256');
  });

  it('defaults a missing key to PS256', () => {
    assert.equal(resolveIdTokenSignAlgorithm({}), 'PS256');
    assert.equal(resolveIdTokenSignAlgorithm(undefined), 'PS256');
    assert.equal(resolveIdTokenSignAlgorithm({ forceLogin: true, state: 's', nonce: 'n' }), 'PS256');
  });

  it('yields RS256 when sending {idTokenAlg:"RS256"}', () => {
    assert.equal(resolveIdTokenSignAlgorithm({ idTokenAlg: 'RS256' }), 'RS256');
  });

  it('still accepts the legacy native key', () => {
    assert.equal(resolveIdTokenSignAlgorithm({ idTokenSignAlgorithm: 'PS256' }), 'PS256');
    assert.equal(resolveIdTokenSignAlgorithm({ idTokenSignAlgorithm: 'RS256' }), 'RS256');
  });
});

describe('SignInWithHuaweiPlugin.ets stays in sync', () => {
  const source = fs.readFileSync(pluginPath, 'utf8');

  it('reads the Dart idTokenAlg key and keeps the legacy name as fallback', () => {
    assert.match(source, /call\.argument\(\s*["']idTokenAlg["']\s*\)/);
    assert.match(source, /call\.argument\(\s*["']idTokenSignAlgorithm["']\s*\)/);
    assert.equal(ID_TOKEN_ALG_KEY, 'idTokenAlg');
    assert.equal(ID_TOKEN_ALG_LEGACY_KEY, 'idTokenSignAlgorithm');
  });

  it('defaults mapIdTokenAlgorithm to PS256 unless the value is RS256', () => {
    const mapFn = source.match(
      /mapIdTokenAlgorithm\(idTokenAlg:\s*string\):[\s\S]*?\n  \}/,
    );
    assert.ok(mapFn, 'mapIdTokenAlgorithm not found in plugin source');
    assert.match(mapFn[0], /idTokenAlg\s*==\s*["']RS256["']/);
    assert.match(mapFn[0], /IdTokenSignAlgorithm\.PS256/);
    assert.doesNotMatch(
      mapFn[0],
      /idTokenAlg\s*==\s*["']PS256["'][\s\S]*IdTokenSignAlgorithm\.RS256/,
    );
  });
});
