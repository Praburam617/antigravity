# You, Through My Eyes

A personalized, mobile-first interactive digital letter website created for **Jao 🩵**.

## Features

- **9-screen interactive storybook** with smooth page transitions, swipe-left/swipe-right navigation, Previous/Next buttons, progress dots, and a compact chapter menu.
- **Handcrafted SVG illustrations & animations**:
  - Opening pastel-pink envelope with heart seal, flap opening, letter slide-out, and sparkles.
  - Sequential animated memory timeline & Instagram notification.
  - Bouncing typing dots & thought bubble.
  - Phone-call audio waveform & interactive **Surya siripu 😂** sticker.
  - Blooming flowers & gentle underline reveal.
  - Animated 15-day calendar & incoming call heart.
  - Sealed secret envelope with lock wiggle & tap-to-reveal.
  - Coffee cups with rising steam & open notebook.
  - Animated sunset final page with **Read Again ↻** full reset.
- **Mobile-first responsive design** tested from `320px` to `430px` with `dvh` support, safe-area padding, minimum `44px` touch targets, and `prefers-reduced-motion` accessibility support.
- **Optional background music**: Place a royalty-free instrumental file at `assets/audio/theme.mp3` to automatically enable the muted-by-default music toggle. When no audio file is present, the button stays hidden.

## Local Preview

Open `index.html` directly in a browser or serve locally:

```bash
npx serve .
```

Or with Python:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in Chrome DevTools mobile emulation (`390x844` or `375x667`).
