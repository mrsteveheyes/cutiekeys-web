# CutieKeys website

A one-page site for CutieKeys. Plain HTML, CSS and JavaScript: no build step.

- `index.html`: the page
- `privacy/index.html`: the privacy policy, at cutiekeys.app/privacy/ (copied from `mochi/docs/store/privacy-policy.md`: change both together)
- `support/index.html`: the support page, at cutiekeys.app/support/
- `style.css`: styles, including the CSS iPhone
- `script.js`: the scroll tour, the "Have a go" font tryout and the Cuties row
- `assets/cuties/`: the Cutie drawings, copied from `mochi/docs/design/rebrand/buddy/`
- `assets/icon.png`: the app icon

Run it locally:

    python3 -m http.server 4321

Terms link to Apple's standard licence agreement (EULA).

The App Store link is https://apps.apple.com/gb/app/cutiekeys/id6846830641 (header button and both store buttons in `index.html`).
