# chicken0248.fyi

[chicken0248.fyi](https://chicken0248.fyi/) is my DFIR and blue-team portfolio. It brings together threat and incident reports, security research, certification reviews, and labs I’ve built.

## Local preview with Inspect Mode

From the repository root, start the preview with Python 3.9 or newer:

```sh
python3 .dev/inspect-preview/serve.py
```

On Windows, use `py -3` in place of `python3`.

Open [Inspect Mode](http://127.0.0.1:8766/?inspect=1), click a part of the page to pin it, and use **Copy label** to refer to it in an edit request. **Browse** lets you follow links while keeping the inspector available on the next page. **Exit** returns to the normal preview.

### Remote development

Start the preview on the remote machine, then forward port `8766` over SSH from your computer:

```sh
ssh -N -L 8766:127.0.0.1:8766 your-dev-host
```

Open the same local preview URL. The tools sync through Git, but GitHub Pages excludes `.dev/` from the published site. The preview adds the overlay only to local responses and does not modify the site’s HTML files.
