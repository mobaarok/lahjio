import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Content Security Policy: the browser may load scripts, styles, fonts and
// data only from the places listed here, which blocks most injected code.
// GitHub Pages can't send security headers, so it goes in index.html as a
// <meta> tag, and only in builds: the dev server needs inline scripts.
// When the app starts using a new outside service, add its address here.
function contentSecurityPolicy(env, mode) {
  const authDomain = `https://${env.VITE_FIREBASE_AUTH_DOMAIN || 'lahjio.firebaseapp.com'}`
  // Local Firebase emulators (npm run emulators), for testing a build
  const emulators = mode === 'emulators' ? ' http://127.0.0.1:9099 http://127.0.0.1:8080 ws://127.0.0.1:8080' : ''
  return [
    "default-src 'self'",
    // Google sign-in (apis.google.com) and Google Analytics
    "script-src 'self' https://apis.google.com https://www.googletagmanager.com",
    // unsafe-inline for style attributes some libraries set. Fonts are our own.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    // Google profile pictures, Analytics pixels, and the tiny image Firestore
    // loads from www.google.com to check whether a lost connection is back
    "img-src 'self' data: blob: https://*.googleusercontent.com https://www.googletagmanager.com https://*.google-analytics.com https://www.google.com",
    "media-src 'self' data: blob:",
    // Firebase Auth and Firestore (*.googleapis.com), Analytics
    `connect-src 'self' https://*.googleapis.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com ${authDomain}${emulators}`,
    // The Google sign-in popup talks to the app through a hidden frame
    `frame-src ${authDomain} https://accounts.google.com https://apis.google.com`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
}

// Offline support: writes dist/sw.js from the template src/service-worker.js,
// filling in the list of app files of this build and a version made from them
// (so phones download the files again only when something changed).
// Admin pages and fonts are left out of the list (fonts are saved when used).
function serviceWorker() {
  return {
    name: 'lahjio-service-worker',
    apply: 'build',
    writeBundle(options, bundle) {
      const isAdmin = (file) => /^(Admin|admin-)/.test(file.split('/').pop())
      const built = Object.keys(bundle).filter((file) => /\.(js|css|html)$/.test(file) && !isAdmin(file))
      // Files from public/ that the app page needs
      const files = [...built, 'icon.svg', 'manifest.webmanifest'].sort()
      const html = bundle['index.html']?.source ?? ''
      const template = readFileSync(fileURLToPath(new URL('./src/service-worker.js', import.meta.url)), 'utf8')
      // Changes when any app file or the service worker's own code changes
      const version = createHash('sha256').update(files.join('\n') + html + template).digest('hex').slice(0, 12)
      const code = template
        .replace('const VERSION = "dev"; /* VERSION */', `const VERSION = "${version}";`)
        .replace('const APP_FILES = []; /* APP_FILES */', `const APP_FILES = ${JSON.stringify(files)};`)
      if (code === template) throw new Error('service-worker.js: VERSION or APP_FILES marker not found')
      writeFileSync(join(options.dir, 'sw.js'), code)
    },
  }
}

// The VITE_ values from .env (or .env.emulators), filled in when the build starts
let buildEnv = {}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    serviceWorker(),
    {
      name: 'lahjio-csp',
      apply: 'build',
      configResolved(config) {
        buildEnv = config.env
      },
      transformIndexHtml() {
        return [{
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy(buildEnv, mode) },
          injectTo: 'head-prepend',
        }]
      },
    },
  ],
  // Firestore 13 imports a large regex library it needs only for a feature
  // we don't use; see src/lib/stubs/re2js.js
  resolve: {
    alias: { re2js: fileURLToPath(new URL('./src/lib/stubs/re2js.js', import.meta.url)) },
  },
  base: './',
  build: {
    rolldownOptions: {
      output: {
        // Libraries in their own files. They change only when we update
        // them, so phones keep them cached across our deploys and download
        // just our own code again. Google Analytics (firebase/analytics and
        // what it needs) stays out of the Firebase file: it loads on its
        // own, after the app has started (lib/googleAnalytics.js).
        codeSplitting: {
          groups: [
            {
              name: 'firebase',
              test: /node_modules[\\/](@firebase[\\/](?!analytics|installations)|firebase[\\/](?!analytics))/,
            },
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
}))
