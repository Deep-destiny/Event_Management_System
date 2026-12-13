import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/server.ts',
    '!src/index.ts',
    '!src/scripts/**/*.ts',
  ],
  coverageDirectory: 'coverage',
  testTimeout: 30000,
};

export default config;
