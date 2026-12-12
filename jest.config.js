module.exports = {
  testEnvironment: "jsdom",
  moduleFileExtensions: ["js", "jsx", "json", "vue", "ts", "tsx"],
  transform: {
    "^.+\\.vue$": "@vue/vue3-jest",
    ".+\\.(css|styl|less|sass|scss|svg|png|jpg|ttf|woff|woff2)$":
      "jest-transform-stub",
    "^.+\\.tsx?$": "ts-jest",
    '^.+\\.jsx?$': 'babel-jest',
  },
  transformIgnorePatterns: ["/node_modules/(?!vuetify/)"],
  setupFiles: ["<rootDir>/tests/unit/setup.ts"],
  moduleNameMapper: {
    "^vuetify/styles$": "<rootDir>/tests/unit/styleMock.js",
    "^vuetify/components$": "<rootDir>/node_modules/vuetify/lib/components/index.js",
    "^vuetify/directives$": "<rootDir>/node_modules/vuetify/lib/directives/index.js",
    "^vuetify/iconsets/md$": "<rootDir>/node_modules/vuetify/lib/iconsets/md.js",
    "^vuetify/locale$": "<rootDir>/node_modules/vuetify/lib/locale/index.js",
    "^@/(.*)$": "<rootDir>/src/$1"
  },
  testMatch: [
    "**/tests/unit/**/*.spec.(js|jsx|ts|tsx)|**/__tests__/*.(js|jsx|ts|tsx)"
  ],
  testEnvironmentOptions: {
    url: "http://localhost/"
  }
};
