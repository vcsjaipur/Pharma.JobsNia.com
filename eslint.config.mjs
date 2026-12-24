import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'vardhman-pharma-jobs-complete.html'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
