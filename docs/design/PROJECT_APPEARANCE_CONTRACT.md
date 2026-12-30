# Project appearance in Origin consumers

User-facing projects should author both light and dark accents in `experience.themes` in `ORIGIN_PROJECT_EXPERIENCE.json`, alongside their design direction and brand artwork. Aperture and Pierloom can read the same pair. This Pierloom implementation does not publish an Origin-wide requirement.

```json
{
  "themes": {
    "light": { "accent": "#215C69" },
    "dark": { "accent": "#9BDDCD" }
  }
}
```

Both values must be six-digit hexadecimal colors. Consumers use the current theme to choose the authored accent and retain their own text, focus, warning, and action colors. A missing or invalid pair uses the consumer's neutral appearance. A logo keeps its original proportions and supplied colors. Center visible artwork inside a consistent frame and retain intentional opaque backgrounds.

In Pierloom, project accents apply locally to the app selection and profile. A small set of older approved projects uses accent swatches verified against their tracked design tokens while they adopt the descriptor. The profile's route and configuration source must match the current inventory. Presentation data does not grant access or indicate health.
