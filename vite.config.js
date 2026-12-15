import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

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
    // Google Fonts; unsafe-inline for style attributes some libraries set
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    // Google profile pictures, Analytics pixels
    "img-src 'self' data: blob: https://*.googleusercontent.com https://www.googletagmanager.com https://*.google-analytics.com",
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

// The VITE_ values from .env (or .env.emulators), filled in when the build starts
let buildEnv = {}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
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
