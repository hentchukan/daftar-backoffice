const test = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { transformFileSync } = require('@babel/core');

// Run the CMS entry point without a browser, a real identity or a network.
const { code } = transformFileSync(require.resolve('../src/main.js'), {
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs'],
});

for (const outcome of ['authenticated', 'unauthenticated', 'rejected']) {
    test(`CMS startup keeps authentication data out of logs when ${outcome}`, async () => {
        let mounted = false;
        let mode;
        const marker = 'private-test-marker';
        const failure = new Error(marker);
        const keycloak = {
            token: marker,
            async init(options) {
                mode = options.onLoad;
                if (outcome === 'rejected') throw failure;
                return outcome === 'authenticated';
            },
        };
        const app = {
            config: { globalProperties: {} },
            use() { return this; },
            mount() { mounted = true; },
        };
        let leaked = false;
        const capture = (...args) => {
            if (args.some(arg => arg === failure || String(arg).includes(marker))) leaked = true;
        };
        const modules = {
            '@/services/keycloak.ts': keycloak,
            'vue/dist/vue.esm-bundler.js': { createApp: () => app },
            'feather-icons': { replace() {} },
        };
        runInNewContext(code, {
            require: id => modules[id] || {},
            console: { log: capture, warn: capture, error: capture, info: capture, debug: capture },
            localStorage: { getItem: () => null },
            document: { querySelector: () => ({ classList: { add() {} } }) },
        });
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(mode, 'login-required');
        assert.equal(mounted, outcome === 'authenticated');
        assert.equal(leaked, false, 'startup exposed private data');
        keycloak.onAuthError(failure);
        assert.equal(leaked, false, 'authentication callback exposed private data');
    });
}
