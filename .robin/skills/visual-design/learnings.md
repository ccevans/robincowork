# visual-design — Learnings

Capture lessons learned from each run.

1. **Text clipping is the #1 SVG defect.** Value labels at chart edges get cut off more than 50% of the time on first drafts. Always add 40-60px padding to the viewBox beyond the last label's expected position.

2. **Column overlap is the #2 SVG defect.** Dollar ranges and percentage labels are wider than they look. Calculate `characters x font-size x 0.6` for every text element and verify no overlaps before delivery.

3. **Dark backgrounds in inline graphics clash with article layouts.** The surrounding page is white or light. A dark-background chart creates a jarring visual break. Use white/cream backgrounds for inline graphics; reserve dark for social/OG images.

4. **Labels on top of chart lines are unreadable.** When a data label sits directly on the line it describes, both become unreadable. Ensure 20px minimum clearance between labels and chart elements.

5. **SVG viewBox changes require background rect updates.** When you widen the viewBox to fix clipping, the background `<rect>` must be updated to match — otherwise you get a visible edge where the background stops.

6. **Clustered data points need staggered labels.** When 3+ values are close together (e.g., rates: 5.87%, 5.75%, 5.99%), labels overlap. Alternate above/below or stagger horizontally.

7. **Stock photo searches work best with specific scenes, not abstract concepts.** "Modern home exterior" yields usable photos. "Real estate innovation" yields unusable abstract images. Be concrete in search terms.

8. **JPEG quality below 80% introduces visible artifacts on text.** OG images with text overlays need at least 85% quality to keep text crisp. Don't over-compress.
