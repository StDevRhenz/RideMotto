import tseslint from 'typescript-eslint';
export default [{ignores:['node_modules/**','build/**']}, ...tseslint.configs.recommended, {files:['capture/**/*.ts','capture/**/*.tsx'],rules:{'@typescript-eslint/no-explicit-any':'off'}}, {files:['**/*.mjs'],rules:{'@typescript-eslint/no-unused-vars':'off'}}];
