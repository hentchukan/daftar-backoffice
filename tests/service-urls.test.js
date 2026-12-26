const test = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { transformFileSync } = require('@babel/core');
const vueRouter = require('vue-router');

function loadModule(path, globals) {
    const { code } = transformFileSync(require.resolve(path), {
        babelrc: false,
        configFile: false,
        plugins: ['@babel/plugin-transform-modules-commonjs'],
    });
    const exports = {};
    runInNewContext(code, { exports, ...globals });
    return exports;
}

for (const frontUrl of ['http://localhost:9000', 'https://front.example.invalid']) {
    test(`/articles redirects to the configured site at ${frontUrl}`, async () => {
        const process = { env: { VUE_APP_FRONT_URL: frontUrl } };
        const config = loadModule('../config.js', { process });
        const window = { location: {} };
        const modules = {
            'vue-router': { ...vueRouter, createWebHistory: vueRouter.createMemoryHistory },
            '../../config': config,
        };
        const { default: router } = loadModule('../src/router/index.js', {
            process,
            window,
            document: { querySelectorAll: () => [] },
            require: id => modules[id] || {},
        });

        await router.push('/articles');
        assert.ok(window.location.href === frontUrl, 'redirect must use VUE_APP_FRONT_URL');
    });
}
