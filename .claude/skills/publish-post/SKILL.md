---
name: publish-post
description: Add, check, preview and publish projects or writing posts on this site. Use for any new or edited post, and for the checks before any push to this repo.
---

Never push without showing a preview and getting the owner's OK for that push.

## Add a post
1. Get the text, and whether it goes under `projects` or `writing`. Ask if it should be pinned. The homepage shows up to three pinned posts, newest first.
2. Always ask which picture to use for the thumbnail, for both categories. Do not choose one without asking. By default, remove its background. Use the picture with its background only if the owner asks.
3. Start from `post-template.md` in this folder. Save as `_posts/YYYY-MM-DD-short-name.md`. Unfinished posts go in `_drafts/short-name.md`, which git ignores.
4. Make images with the script, which also leaves out photo location data:
   - Thumbnail with no background (default): `swift .claude/skills/publish-post/cutout.swift INPUT images/posts/short-name/thumbnail.png`
   - Thumbnail with its background: `swift .claude/skills/publish-post/make-image.swift thumb INPUT images/posts/short-name/thumbnail.jpg`
   - `swift .claude/skills/publish-post/make-image.swift photo INPUT images/posts/short-name/what-it-shows.jpg`
   Each post has its own folder, named like the post. Image names are lowercase, use hyphens instead of spaces, and say what the picture shows. Number a series, such as `step-1-wiring.jpg`. The thumbnail is always `thumbnail.png` or `thumbnail.jpg`. If the same picture is also in the post, set `show_thumbnail_in_post: false`. On the line after the pictures, `{: .picture-grid}` makes a two-column grid and `{: .single-picture}` puts one picture in a matching white frame. For dark pictures and screenshots, use `{: .single-picture .no-frame}`. Use these so sizes stay consistent.
   Look at each result. For a cutout, check for missing parts, leftover background and rough edges, and ask for another photo if it is not clean. If the center crop cuts off the subject, crop the source first.

## Before every push, including pushes with no post
1. Proofread all changed text for typos, grammar, wrong names or units, and steps or code that look wrong. List the suggestions. Do not change the owner's wording or facts without their OK. Lowercase: the site name, menu, gadget screen and Instagram captions. Normal capitals: the about page, blog posts and writing samples, including their titles and summaries.
2. Build to a temporary folder and run the checker:
   `jekyll build -d TMP/site && python3 .claude/skills/publish-post/check-site.py . TMP/site`
   GitHub Pages uses Jekyll 3.10, so avoid features that only exist in Jekyll 4.
3. Open external links that were added, and look at the changed pages in a browser.
4. Show the preview with `jekyll serve --host 127.0.0.1 -d TMP/site` (add `--drafts` for drafts). List what will be pushed and wait for an OK.
5. After pushing, confirm the live page loads.
