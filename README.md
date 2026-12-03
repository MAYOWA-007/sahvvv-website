# SAHVVV

Official SAHVVV artist website. This branch contains the 20 Degrees design and the Dangerous music and video sections.

Website: https://sahvvv.com/

## Preview

From the directory containing `index.html`, run `python -m http.server 4192 --bind 127.0.0.1`, then open `http://127.0.0.1:4192/`. The site uses static HTML, CSS, and JavaScript. The Spotify player loads when requested, and the official YouTube music video loads when the Watch section comes into view or a visitor selects Play. Each video has a direct link to its source.

## Release artwork

The cover images in `assets/twenty/` come from the approved 6144 × 6144 Ice Blue JPEG. The 480, 960, and 1440 WebPs serve the responsive hero. The artwork viewer loads the 2400 WebP on request. The 1200 JPEG serves as the social sharing image.

The midnight oil and pearl gouache paintings are original ImageGen backgrounds. Each has a lighter phone export and a 2160 pixel desktop export upscaled from its 1536 pixel generation. Instrument Serif and Archivo are self-hosted under their included font licenses.

The release date is December 11, 2026, as announced on SAHVVV’s Instagram. The same bio links to the Feature.fm campaign at https://ffm.to/4vry8dp, which handles Spotify and TIDAL pre-saves, Apple Music pre-add, and fan subscriptions. The website uses that one official destination and offers an all-day calendar download. The hero and links page work without JavaScript.

The painted invitation opens on request with pre-save and calendar actions. Watch leads with the official Dangerous music video, with muted autoplay and a custom control bar. Five reels from SAHVVV’s Instagram grid follow, with an Instagram embed and direct reel link for each and mobile swipe through Embla Carousel 8.6.0. The published vanilla JavaScript build and its MIT license are included in `assets/vendor/`. The collection includes phone and desktop wallpapers and the Frost Match game. The link-in-bio page is `/links/`.
