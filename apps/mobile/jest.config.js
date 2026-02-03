module.exports = {
    preset: 'jest-expo',
    setupFilesAfterEnv: [
        '@testing-library/react-native/extend-expect'
    ],
    transformIgnorePatterns: [
        'node_modules/(?!(?:.pnpm/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@raftup/.*))'
    ],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@raftup/shared$': '<rootDir>/../../packages/shared/src'
    },
    testPathIgnorePatterns: [
        '/node_modules/',
        'connectivity.test.ts'
    ],
    transform: {
        '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
    },
};
