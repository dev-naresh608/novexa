/**
 * Stands in for the "ajv" package (see the alias in vite.config.js).
 *
 * The avatar library uses ajv only to check that the avatar file is well formed.
 * Ours is a fixed file in this folder, so checking it again in every visitor's
 * browser is wasted work: ajv is about 120 KB and builds its checks with eval,
 * which the site's Content-Security-Policy blocks.
 */
export default class Ajv {
  compile() {
    return () => true;
  }
}
