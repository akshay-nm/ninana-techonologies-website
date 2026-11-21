import nextVitals from 'eslint-config-next/core-web-vitals'

const config = [
  ...nextVitals,
  {
    files: ['src/components/three/**/*.jsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
]

export default config
