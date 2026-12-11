# Fetch official lab scenarios

Read when obtaining the official scenario for a new lab. Use the section for its platform; if browser tools are unavailable, ask the user to provide the official text. Do not invent or summarize it.

### Fetching scenario text from the platform

The `description` should be the **official platform scenario** — the in-character story/briefing the
player reads before starting. Do not write a summary yourself; fetch the real text.

**CyberDefenders:** Navigate to the lab URL via Chrome browser tools, wait for Vue.js to render, then
extract the scenario with:
```javascript
document.querySelector('[data-v-f87577df]')?.innerText
```
If that returns nothing, fall back to:
```javascript
Array.from(document.querySelectorAll('p')).filter(p => p.innerText.length > 80
  && !p.innerText.includes('CyberDefenders')
  && !p.innerText.includes('cookies')).map(e => e.innerText).join('\n\n')
```

**HackTheBox Sherlocks:** Navigate to the Sherlock page and extract the scenario similarly.

**BTLO / CTF events:** If the platform page is accessible, fetch from there. Otherwise ask the user
to paste the scenario text.

Use the fetched text as the `description` value verbatim. Clean up only whitespace — do not
paraphrase or summarize.
