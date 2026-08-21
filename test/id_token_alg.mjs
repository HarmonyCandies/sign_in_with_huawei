/**
 * MethodChannel argument + ID-token algorithm mapping used by
 * ohos/.../SignInWithHuaweiPlugin.ets composeIdRequest / mapIdTokenAlgorithm.
 *
 * Dart sends `idTokenAlg` (default PS256). Native historically read
 * `idTokenSignAlgorithm`, so a missing key silently became RS256.
 */

export const ID_TOKEN_ALG_KEY = 'idTokenAlg';
export const ID_TOKEN_ALG_LEGACY_KEY = 'idTokenSignAlgorithm';
export const ID_TOKEN_ALG_PS256 = 'PS256';
export const ID_TOKEN_ALG_RS256 = 'RS256';

/**
 * Simulate MethodCall.argument(key): missing keys are undefined.
 *
 * @param {Record<string, unknown> | null | undefined} args
 * @param {string} key
 * @returns {unknown}
 */
export function argument(args, key) {
  if (args == null || !Object.prototype.hasOwnProperty.call(args, key)) {
    return undefined;
  }
  return args[key];
}

/**
 * Read the algorithm string Dart (or a legacy native caller) sent.
 *
 * @param {Record<string, unknown> | null | undefined} args
 * @returns {unknown}
 */
export function resolveIdTokenAlgArg(args) {
  return argument(args, ID_TOKEN_ALG_KEY) ?? argument(args, ID_TOKEN_ALG_LEGACY_KEY);
}

/**
 * Map a MethodChannel algorithm string to the Harmony Account Kit value.
 * Missing / undefined / unknown values default to PS256 (Dart docs).
 *
 * @param {unknown} idTokenAlg
 * @returns {'PS256' | 'RS256'}
 */
export function mapIdTokenAlgorithm(idTokenAlg) {
  if (idTokenAlg == ID_TOKEN_ALG_RS256) {
    return ID_TOKEN_ALG_RS256;
  }
  return ID_TOKEN_ALG_PS256;
}

/**
 * Full composeIdRequest mapping: argument keys then algorithm.
 *
 * @param {Record<string, unknown> | null | undefined} args
 * @returns {'PS256' | 'RS256'}
 */
export function resolveIdTokenSignAlgorithm(args) {
  return mapIdTokenAlgorithm(resolveIdTokenAlgArg(args));
}
