# Fonts

Yasi Translate uses the Google Font `Vazirmatn` through the stylesheet links in `index.html`, `404.html`, and `offline.html`.

The CSS fallback is:

```css
font-family: "Vazirmatn", sans-serif;
```

To self-host the font later, place the font files in this folder and update `assets/css/variables.css` with `@font-face` declarations.
