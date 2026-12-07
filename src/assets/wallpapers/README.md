# Wallpapers

Drop your own photos here (JPEG or PNG, landscape works best). Each one
shows up in Settings > Wallpaper. The file name becomes its label:
`london-at-night.jpg` shows as "London at night".

Before committing, run:

    npm run wallpapers

The repo is public, and phone photos carry hidden metadata, usually the
GPS location where they were taken. That command removes it, fixes
rotation and shrinks big photos. `npm run lint` fails if a photo still has
metadata, as a safety net.
