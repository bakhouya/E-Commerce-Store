

const globals = require('globals');
const pluginJs = require('@eslint/js');

module.exports = [
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
    },
    rules: {
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',        
          varsIgnorePattern: '^_',        
          args: 'after-used',             
        },
      ],
    },
  },
  pluginJs.configs.recommended,
];