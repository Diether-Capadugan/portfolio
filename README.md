# React + TypeScript + Vite

## Contact form email

The contact form sends mail through Gmail SMTP using PHPMailer. The SMTP
credentials stay in the server-side `.env` file and are never sent to the
browser. Gmail is free to use for this, but Google enforces daily sending
limits; this is not unlimited email.

1. Install PHP 8.1+ with the OpenSSL extension and Composer.
2. From the project root, run `composer install`.
3. Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell).
   Set `MAIL_TO` to the inbox that should receive messages, `SMTP_USERNAME` to
   the Gmail account that sends them, and `SMTP_PASSWORD` to that account's
   Google App Password (not its regular password). Remove spaces from the app
   password. Never commit or share `.env`.
4. Start the PHP API with `php -S 127.0.0.1:8000 -t .`.
5. In another terminal, run `npm run dev`. Vite proxies `/api` requests to PHP.

Google says personal Gmail may block sending after more than 500 messages in a
day; limits can change. See [Gmail sending limits](https://support.google.com/mail/answer/22839).

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
