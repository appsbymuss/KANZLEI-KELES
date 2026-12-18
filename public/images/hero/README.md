# Hero Images

Place 5 hero images here named `hero-1.jpg` through `hero-5.jpg`.

## Requirements
- **Format**: JPG (will be optimized to AVIF/WebP by Next.js Image)
- **Aspect Ratio**: Landscape (recommended ~16:9 or 4:3)
- **Resolution**: At least 1920px wide for desktop, 1200px for mobile
- **Focal Points**: Configured in `content/hero.ts` via `focalPoint` (object-position)
- **Treatment**: Navy overlay gradient, slight desaturation, film grain applied via CSS

## Current Configuration (content/hero.ts)
| Image | Focal Point | Alt Key | Caption Key |
|-------|-------------|---------|-------------|
| hero-1.jpg | center 35% | hero.alt1 | hero.caption1 |
| hero-2.jpg | center 40% | hero.alt2 | hero.caption2 |
| hero-3.jpg | center 30% | hero.alt3 | hero.caption3 |
| hero-4.jpg | center 45% | hero.alt4 | hero.caption4 |
| hero-5.jpg | center 35% | hero.alt5 | hero.caption5 |

## TODO
- [ ] Add real photography (5 images)
- [ ] Verify alt texts in messages/{de,en,tr,ar}.json match the images
- [ ] Test responsive crops on mobile (portrait-friendly focal points)
- [ ] Optimize file sizes (target <150KB total for first view on mobile)

## Placeholder
If images are missing, elegant navy/gold duotone placeholders will be shown automatically.