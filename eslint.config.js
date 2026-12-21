export default [
  {
    files: ['site/**/*.js', 'tests/**/*.js', 'tests/**/*.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly', location: 'readonly', performance: 'readonly', requestAnimationFrame: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', setInterval: 'readonly', clearInterval: 'readonly', addEventListener: 'readonly', innerWidth: 'readonly', innerHeight: 'readonly', devicePixelRatio: 'readonly', SpeechSynthesisUtterance: 'readonly', Path2D: 'readonly', Option: 'readonly', globalThis: 'readonly', console: 'readonly', URLSearchParams: 'readonly', URL: 'readonly', process: 'readonly', fetch: 'readonly', matchMedia: 'readonly', screen: 'readonly', getComputedStyle: 'readonly', sessionStorage: 'readonly' } },
    rules: { 'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }], 'no-undef': 'error', eqeqeq: ['error', 'smart'], 'prefer-const': 'warn' }
  },
  { ignores: ['site/corrida/**', 'site/letras/**', 'site/chuva/**', 'site/index.html'] }
];
