import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

/**
 * Flat config nativo.
 *
 * `eslint-config-next` 16 ya exporta arrays de flat config, así que NO se usa
 * `FlatCompat`: el puente de eslintrc revienta con una estructura circular al
 * intentar validar el plugin de React de este config.
 */
const config = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      '.agents/**',
      '.claude/**',
      '.impeccable/**',
      'src/app/(payload)/admin/importMap.js',
      // Generado por Payload: no tiene sentido enlintar 2.700 líneas de tipos.
      'src/payload/payload-types.ts',
      'src/payload/migrations/**',
    ],
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
]

export default config
