# Visual Design

Domain knowledge for the design step: creating infographics, OG images, data visualizations, thumbnails, and other visual assets.

## Before Starting

1. Read `.robin/skills/visual-design/learnings.md` for past mistakes
2. Identify the asset type needed (SVG infographic, OG image, chart, banner)
3. Check if brand tokens exist (colors, fonts, logo files) in your project
4. Understand the target dimensions and format

## Core Methodology

### Asset Types

| Asset | Dimensions | Format | Use Case |
|-------|-----------|--------|----------|
| Blog inline graphic | 800 x 400-600 | SVG | Charts, timelines, comparisons in articles |
| OG / social sharing | 1200 x 630 | JPEG (85%) | Social media previews |
| Hero banner | 800 x 400 | SVG | Top of blog posts and guides |
| Email header | 600 x 200 | PNG | Email marketing visuals |

### SVG Infographic Rules

**Structure every SVG with accessibility:**
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"
     role="img" aria-labelledby="title-id desc-id">
  <title id="title-id">Chart Title</title>
  <desc id="desc-id">Description of what the chart shows.</desc>
  <!-- Content -->
</svg>
```

**Embed brand colors and fonts directly** in SVG `<style>` blocks. Don't rely on external stylesheets — SVGs must be self-contained.

**Use system fonts only.** Custom web fonts won't render in all SVG contexts. Use `font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`.

### SVG Quality Gates (Mandatory)

Every SVG must pass these checks before delivery:

1. **No text clipping.** If any text is cut off at the viewBox edge, increase the viewBox or reposition. This is the most common failure.
2. **White or cream backgrounds for inline graphics.** Dark backgrounds are reserved for CTA banners and OG images only.
3. **Proportional data representation.** Bar heights must be calculated as `(value / maxValue) * maxBarHeight`. Never hardcode heights.
4. **No dead whitespace.** Size the viewBox for the actual data, not for hypothetical data.
5. **Minimum 12px text in SVG.** At 600px viewport width, 12px SVG text renders at roughly 9px — the minimum for legibility.
6. **No placeholder data.** Every number in the chart must match real data from the content.
7. **No column overlap.** Estimate text width as `characters x font-size x 0.6`. Ensure at least 20px gap between columns. Widen the viewBox rather than shrinking text.
8. **Background covers full viewBox.** The background rect must match the viewBox dimensions exactly.
9. **Labels clear of lines and bars.** At least 20px vertical clearance between data labels and chart elements. Stagger labels when data points cluster.
10. **Annotations in clear whitespace.** Callout text must not overlap bars, lines, or labels.

### OG Image Pipeline

1. **Find a relevant photo** from a stock photo API (Pexels, Unsplash) or local assets
2. **Resize to 1200x630** with cover/crop fit
3. **Composite a text overlay:** dark gradient (bottom 60%) + white title + subtitle + logo
4. **Output as JPEG** at 85% quality, under 300KB

### Data Visualization Best Practices

- **Bar charts:** Best for comparing quantities across categories
- **Line charts:** Best for showing trends over time
- **Tables:** Best for precise value comparisons (use HTML tables, not SVG)
- **Timelines:** Best for sequential processes with dates
- **Process flows:** Best for step-by-step workflows

### Color Contrast

- Minimum 4.5:1 contrast ratio for all text
- Never rely on color alone to convey meaning — add labels, patterns, or icons
- Test with a contrast checker before delivery

## Quality Checklist

- [ ] SVG has `role="img"`, `<title>`, `<desc>`, `aria-labelledby`
- [ ] No text clipped at viewBox edges
- [ ] Data is proportionally represented (no hardcoded heights)
- [ ] Minimum 12px font size throughout
- [ ] No overlapping text, labels, or annotations
- [ ] Background rect matches viewBox dimensions
- [ ] Color contrast meets 4.5:1 minimum
- [ ] File size within target (SVG < 50KB, JPEG < 300KB)

## Common Mistakes to Avoid

1. **Text clipping at viewBox edges.** The most common SVG failure. Value labels like "$4,800" and axis labels get truncated when the viewBox is too tight. Always check edge labels.
2. **Dark chart backgrounds in blog content.** Blog articles have white backgrounds. A dark chart looks jarring and breaks visual flow. Reserve dark backgrounds for OG images and CTAs.
3. **Hardcoded bar heights.** If bars don't scale proportionally to values, the chart lies visually. Always calculate heights from the data.
4. **Overlapping columns in comparison tables.** Dollar ranges like "$221K-$228K" at 18px are ~150px wide. They collide with adjacent columns constantly. Calculate text width before placing.
5. **Placeholder data left in the final asset.** "1,234" and "Lorem ipsum" have no place in a delivered graphic. Every value must come from real data.

## Output Format

Deliver assets to the specified output directory with descriptive filenames:
- `{topic}-comparison-chart.svg` (not `chart1.svg`)
- `{topic}-og-image.jpg` (not `hero.jpg`)

Include alt text for every raster image delivered.
