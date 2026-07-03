# Yasi Translate

Yasi Translate is a premium static AI translation website built with only HTML5, CSS3, and Vanilla JavaScript ES6 modules. It uses a luxury pink glassmorphism interface and is ready to deploy directly to GitHub Pages.

No React. No Vue. No Angular. No Laravel. No Node.js. No jQuery. No TypeScript.

## Features

- Large source textarea
- Large translation textarea
- Auto language detection
- Source language selector
- Target language selector
- Swap languages button
- Translate button
- Copy translation button
- Speak input text
- Speak translated text
- Clear button
- Character counter
- Word counter
- Smooth loading state
- Success notifications
- Error notifications
- Auto-resizing textareas
- Keyboard shortcut: `Ctrl + Enter` or `Cmd + Enter`
- Translation history in LocalStorage
- Searchable history
- Delete single history item
- Clear all history
- Favorite translations
- Favorites filter
- Light mode
- Dark mode
- System theme detection
- Saved theme preference
- PWA manifest
- Service worker
- Offline page
- Installable app structure
- SEO metadata
- OpenGraph tags
- Twitter cards
- Favicon
- Robots file
- Sitemap
- Keyboard-accessible controls
- ARIA labels and live regions
- Visible focus states

## Project structure

```text
yasi-translate/
│
├── index.html
├── 404.html
├── offline.html
├── README.md
├── robots.txt
├── sitemap.xml
├── manifest.json
├── service-worker.js
│
├── assets/
│   ├── css/
│   │   ├── variables.css
│   │   ├── animations.css
│   │   ├── components.css
│   │   ├── responsive.css
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── app.js
│   │   ├── history.js
│   │   ├── languages.js
│   │   ├── notifications.js
│   │   ├── speech.js
│   │   ├── storage.js
│   │   ├── theme.js
│   │   ├── translate.js
│   │   └── utils.js
│   │
│   ├── fonts/
│   │   └── README.md
│   │
│   ├── icons/
│   │   ├── favicon.svg
│   │   ├── icon.svg
│   │   ├── icon-192.svg
│   │   ├── icon-512.svg
│   │   └── maskable-icon.svg
│   │
│   └── images/
│       ├── logo.svg
│       ├── splash.svg
│       └── og-image.svg
│
└── docs/
    └── deployment-notes.md
```

## How to run locally

Because the project uses ES6 modules, open it through a local static server instead of opening `index.html` directly from the file system.

Any static server works. For example, with Python installed:

```bash
cd yasi-translate
python -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Deploy to GitHub Pages

1. Create a new GitHub repository.
2. Upload all files from the `yasi-translate` folder to the repository root.
3. Go to **Settings** → **Pages**.
4. Set source to **Deploy from a branch**.
5. Select the `main` branch and `/root` folder.
6. Save.
7. GitHub Pages will publish the site.

## Translation API architecture

All translation network requests are isolated in:

```text
assets/js/api.js
```

The UI never calls an API directly. It only talks to the `TranslationProvider` class.

Current default provider:

```text
https://api.mymemory.translated.net/get
```

The current provider is keyless and suitable for a static GitHub Pages demo or lightweight production use. For heavy production traffic, replace it with your own paid or private translation API.

## How to replace the translation API

Open:

```text
assets/js/api.js
```

Replace the implementation inside the `TranslationProvider.translate()` method.

Keep the returned object shape the same:

```js
return {
  original: cleanText,
  translated: "Translated text from your provider",
  source: detectedSource,
  target,
  provider: "Your Provider Name",
  detectedSource
};
```

The rest of the website will continue to work without changes.

## Language detection

Auto detection is handled in the service layer with lightweight script-based detection. This keeps the app static and private while still providing practical language detection for common scripts and languages.

For enterprise-grade language detection, replace `detectLanguage()` in `assets/js/api.js` with your preferred provider endpoint.

## LocalStorage data

Yasi Translate stores user data locally in the browser:

- Translation history
- Favorite translations
- Theme preference

No backend database is used.

Storage keys are managed in:

```text
assets/js/storage.js
```

## Customization

### Colors

Edit:

```text
assets/css/variables.css
```

Main brand colors:

```css
--primary: #ff4fa3;
--secondary: #ff9ecf;
```

### Layout and components

Edit:

```text
assets/css/components.css
assets/css/style.css
assets/css/responsive.css
```

### Animations

Edit:

```text
assets/css/animations.css
```

### Logo and icons

Replace the SVG files in:

```text
assets/icons/
assets/images/
```

### SEO

Update SEO URLs in:

```text
index.html
robots.txt
sitemap.xml
```

Current canonical domain:

```text
https://yasi-translate.github.io/
```

Change this to your final GitHub Pages URL or custom domain.

## Accessibility

The project includes:

- Semantic HTML landmarks
- Skip link
- ARIA labels
- Screen reader live regions
- Keyboard-accessible buttons and form controls
- Visible focus states
- Reduced-motion media query support
- High-contrast text tokens for light and dark modes

## Performance

The project is optimized for static deployment:

- No JavaScript frameworks
- No build step
- Modular ES6 JavaScript
- SVG assets instead of heavy bitmap images
- Cached app shell through service worker
- Minimal external dependency: Google Font only
- Minify-ready CSS and JavaScript structure

## Browser support

Recommended modern browsers:

- Chrome
- Edge
- Safari
- Firefox
- Android Chrome
- iOS Safari

Speech synthesis availability depends on the browser and installed voices.

## Production checklist

Before publishing publicly:

1. Update canonical URLs to your final domain.
2. Update `robots.txt` sitemap URL.
3. Update `sitemap.xml` URLs.
4. Test translation provider request limits.
5. Test PWA installation from HTTPS.
6. Run a Lighthouse audit.
7. Replace the default public translation provider for heavy traffic.

## License

This project is ready for private or commercial use by the project owner.
