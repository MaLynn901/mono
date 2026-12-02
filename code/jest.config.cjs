module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/jest/**/*.test.ts'],
  transform: {
    '^.+\\.tsx?$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-typescript',
      ],
    }],
  },
}
