const js = require('@eslint/js')
const globals = require('globals')
const prettier = require('eslint-config-prettier')

module.exports = [
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: {
      // Kept from the old .eslintrc.js.
      'no-param-reassign': 'error',
    },
  },
  // Prettier owns formatting; turn off rules that would fight it.
  prettier,
]
