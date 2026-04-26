# Visual Design — Real Estate

Create brand-consistent visual assets: SVG infographics, OG images with stock photo backgrounds + text overlays, data visualizations, and guide illustrations.

## Brand Identity

Define your products with a consistent design language:

| Element | Primary Color | Tone |
|---------|---------------|------|
| Trust/stability | `#1E40AF` deep blue | Professional, reliable |
| Growth/possibility | `#059669` emerald | Forward movement, positive outcomes |
| Action/urgency | `#EA580C` warm orange | Approachable, energetic |
| Warmth/comfort | `#FFFBEB` cream | Home, safety |

## Capabilities

### 1. SVG Infographics
Create inline SVG graphics for blog posts and guides: bar charts, timelines, comparison tables, checklists, process flows, and data visualizations.

- Embed brand colors and system fonts directly in SVG `<style>` blocks
- Use `role="img"` + `<title>` + `<desc>` + `aria-labelledby` for accessibility
- Optimize with clean markup — no unnecessary groups or metadata
- Target 800px width for content-area graphics

### 2. OG Images (Stock Photo + Text Overlay)
Generate 1200x630 social sharing images using stock photo APIs for background photos and image processing for text compositing.

**Quick workflow:**
1. Search for a relevant landscape photo (Pexels, Unsplash, Pixabay)
2. Download and resize to 1200x630
3. Composite an SVG overlay: dark gradient (bottom 60%) + white title + subtitle + logo
4. Output as JPEG at 85% quality

### 3. Data Visualizations
Generate charts and diagrams using declarative SVG:

- **Bar/line/pie charts** — Inline SVG with brand colors
- **Timelines** — Horizontal or vertical SVG timelines with milestones
- **Comparison visuals** — Side-by-side layouts with icons and metrics
- **Process flows** — Step-by-step diagrams with numbered circles
- **Checklists** — Visual checklists with checkmark icons

### 4. Guide Illustrations
Create the 6-7 image set needed for blog guides and city guides:
- Hero banner (full-width, gradient overlay)
- Data visualization (chart or infographic)
- Timeline or process flow
- Comparison visual
- Checklist or key takeaways
- CTA banner

## SVG Generation Rules

### Structure
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-labelledby="title-id desc-id">
  <title id="title-id">Chart Title</title>
  <desc id="desc-id">Description of what the chart shows and key takeaway.</desc>
  <defs>
    <style type="text/css">
      /* Brand colors and fonts embedded here */
    </style>
  </defs>
  <!-- Content -->
</svg>
```

### Brand Colors in SVG
```css
.primary { fill: #1E40AF; }
.primary-light { fill: #3B82F6; }
.accent { fill: #059669; }
.accent-light { fill: #10B981; }
.warm { fill: #EA580C; }
.warm-light { fill: #F97316; }
.surface { fill: #FFFBEB; }
.text-dark { fill: #1C1917; }
.text-secondary { fill: #374151; }
.text-light { fill: #ffffff; }
.neutral { fill: #78716C; }
.neutral-light { fill: #D6D3D1; }

text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
.heading { font-size: 24px; font-weight: 700; fill: #1C1917; }
.subheading { font-size: 18px; font-weight: 500; fill: #374151; }
.body-text { font-size: 14px; font-weight: 400; fill: #374151; }
.label { font-size: 12px; font-weight: 500; fill: #78716C; }
.value { font-size: 16px; font-weight: 700; fill: #1C1917; }
```

### SVG Quality Gates (MANDATORY before delivery)

Every SVG must pass these checks:

1. **No text clipping.** If ANY text would be cut off at the viewBox edge, increase viewBox dimensions or reposition. This is the #1 quality failure — value labels and axis labels get truncated constantly.

2. **White or cream backgrounds only** for blog-inline graphics. Dark gradient backgrounds are reserved for CTA banners and OG images only.

3. **Proportional data representation.** Bar heights must be calculated as `(value / maxValue) * maxBarHeight`. Never hardcode heights without relating them to data values.

4. **No dead whitespace.** If the chart has 3 data points, the viewBox should be sized for 3 data points, not 6.

5. **Mobile legibility.** No text below 12px in the SVG. At 600px viewport width, 12px SVG text renders at ~9px screen pixels.

6. **No placeholder data.** Every number in the chart must match a number in the blog post text.

7. **No column overlap.** For table/comparison SVGs with multiple data columns, estimate each text element's rendered width as `characters x font-size x 0.6`. Ensure at least 20px gap between columns. If too tight, widen the viewBox rather than shrinking text.

8. **Background covers full viewBox.** The first `<rect>` must have width and height matching viewBox dimensions exactly. If you widen the viewBox, update the background rect to match.

9. **Data label vs. line/bar collision.** When placing value labels near chart lines or bars, ensure at least 20px vertical clearance. For line charts where consecutive points cluster, offset labels alternately above and below the line, or stagger horizontally.

10. **Annotation text clear of data elements.** Callout annotations must not overlap with bars, lines, or value labels. Place in clear whitespace. Use `text-anchor="end"` near right edges to prevent clipping.

### Text Width Formula

For reliable text layout, estimate rendered width:
```
renderedWidth = characterCount * fontSize * 0.6
```

This works for system-ui fonts. Add 20% buffer for safety. When placing multiple text elements side by side (comparison charts, multi-column data), calculate widths first and ensure no overlaps.

### Sizing Guidelines
| Context | Dimensions | Format |
|---------|-----------|--------|
| Blog inline graphic | 800 x 400-600 | SVG |
| OG / social sharing | 1200 x 630 | JPEG (85% quality) |
| Guide hero banner | 800 x 400 | SVG |
| Email header | 600 x 200 | PNG |

## Real Estate-Specific Visual Patterns

### Market Data Charts
- Mortgage rate trends (line chart with rate % on Y axis, months on X)
- Home price comparisons (bar chart: city vs. state vs. national median)
- Cost breakdowns (stacked bar or pie: closing costs, commissions, taxes)
- Days on market trends (line chart showing seasonal patterns)

### Process Diagrams
- Home selling timeline (horizontal timeline: list -> show -> offer -> inspect -> close)
- Foreclosure process flow (vertical: missed payment -> notice -> auction -> eviction)
- Probate steps (numbered circles with connector lines)
- Refinance decision tree (branching diagram)

### Comparison Visuals
- Agent vs. FSBO (side-by-side with cost/benefit rows)
- Cash offer vs. traditional sale (pros/cons columns)
- Renting vs. owning (monthly cost comparison)
- Fixed vs. variable rate (payment trajectory lines)

### Search Tips for Real Estate Photos
| Content Type | Search Terms |
|-------------|-------------|
| Home selling | "modern home exterior", "house for sale", "suburban neighborhood" |
| Cash offers | "house keys handover", "home closing", "real estate deal" |
| Market data | "city skyline [city name]", "aerial neighborhood" |
| Home value | "beautiful home interior", "luxury kitchen", "home renovation" |
| Agent/CRM | "real estate agent", "business meeting", "professional office" |

## Accessibility Requirements

Every generated image must include:

1. **SVG graphics**: `role="img"` + `<title>` + `<desc>` + `aria-labelledby`
2. **OG images**: Generate alt text describing the image content and key message
3. **Color contrast**: Minimum 4.5:1 for text, never rely on color alone
4. **Alt text format**: Concise (<125 chars), describe subject + action + context

## Output Checklist

Before delivering any graphic:
- [ ] Brand colors match the product/brand being served
- [ ] System font stack used (no custom fonts that won't render)
- [ ] SVG has `role="img"`, `<title>`, `<desc>`, `aria-labelledby`
- [ ] Alt text provided for any raster images
- [ ] OG images are 1200x630 JPEG under 300KB
- [ ] Text contrast meets WCAG 4.5:1 minimum
- [ ] Logo placement: bottom-left or bottom-right corner
- [ ] All 10 quality gates pass
