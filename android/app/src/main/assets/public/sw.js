/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7c04fdc0b72975661e9e8e7746cf7cac"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f40026594fac441a879c423356d1d020"
  }, {
    "url": "pwa-192x192.png",
    "revision": "52b8dac96e9247cfa30d741a404406f0"
  }, {
    "url": "index.html",
    "revision": "ee5fd4345a188386376d80a41e0baf16"
  }, {
    "url": "icon.svg",
    "revision": "df972d4185ab1230ff6fe0ae43ae5af2"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "893c85dfca4df801a9d842ad3a50348c"
  }, {
    "url": "assets/index-CpAIa1UH.css",
    "revision": null
  }, {
    "url": "assets/index-CkicOPi7.js",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000ac848210853125b3ec935575_31416467.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_000000009fc88210863b0ca7e6bc125d_69d69d42.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000829c81f4b36b8c386ade57af_713e7134.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "893c85dfca4df801a9d842ad3a50348c"
  }, {
    "url": "icon.svg",
    "revision": "df972d4185ab1230ff6fe0ae43ae5af2"
  }, {
    "url": "pwa-192x192.png",
    "revision": "52b8dac96e9247cfa30d741a404406f0"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f40026594fac441a879c423356d1d020"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7c04fdc0b72975661e9e8e7746cf7cac"
  }, {
    "url": "manifest.webmanifest",
    "revision": "2f0cd5e331c513978166dc8e8807d300"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
