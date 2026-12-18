// The project is ESM ("type": "module"), so Jest runs with --experimental-vm-modules
// and no transform. Tests talk to the real Express app over HTTP and to a real
// MongoDB instance started in memory, so they need no local database.
export default {
  testEnvironment: "node",
  transform: {},
  testTimeout: 40000,
  setupFiles: ["<rootDir>/tests/env.js"],
  testMatch: ["<rootDir>/tests/**/*.test.js"],
};
