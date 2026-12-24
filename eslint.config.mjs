import js from '@eslint/js';
import globals from 'globals';

// App globals referenced inside page.evaluate() callbacks in tests/scripts.
const appGlobals = {
  seasonInfo: 'readonly',
  SEASON_ORDER: 'readonly',
  SEASON_GREETINGS: 'readonly',
  SEASON_PRAISE: 'readonly',
  SEASON_BULB_COLORS: 'readonly',
  SEASON_MOTIF_COLORS: 'readonly',
  GREETING_OPENERS: 'readonly',
  pickGreeting: 'readonly',
  praiseMessage: 'readonly',
  easterSunday: 'readonly',
  nowruzDate: 'readonly',
  jalaliOf: 'readonly',
  jalaliToDay: 'readonly',
  dayToJalali: 'readonly',
  dayToGregorian: 'readonly',
  dayNumber: 'readonly',
};

export default [
  {
    ignores: ['node_modules/**', 'previews/**', 'icons/**', 'package-lock.json'],
  },
  js.configs.recommended,
  {
    // Classic scripts loaded in order by index.html and sharing one global scope.
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
      'preserve-caught-error': 'off',
    },
  },
  {
    files: ['sw.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.serviceworker, ...globals.browser },
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.mjs'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser, ...appGlobals },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'none' }],
    },
  },
];
