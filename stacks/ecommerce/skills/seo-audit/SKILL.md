# SEO Audit — Ecommerce

Technical and on-page SEO for ecommerce websites. Covers product pages, collection pages, faceted navigation, and content marketing for online stores.

## Ecommerce-Specific Priorities

### Product Page SEO
- Product schema markup (name, price, availability, reviews, SKU, brand)
- Unique title tags: "[Product Name] — [Key Benefit] | [Brand]"
- Unique meta descriptions with price point and CTA
- Canonical tags to prevent duplicate content from variants (color, size)
- Image optimization: descriptive filenames, alt text, WebP format

### Collection/Category Page SEO
- Target "[product category]" and "buy [product category]" keywords
- Unique intro copy (150-300 words) — not just a product grid
- BreadcrumbList schema for navigation hierarchy
- Faceted navigation: noindex filter pages OR use canonical to the main collection
- Pagination: rel="next"/rel="prev" or infinite scroll with crawlable links

### Content Marketing SEO
- Buying guides targeting "[product category] guide" keywords
- Comparison posts targeting "[product A] vs [product B]" keywords
- Internal link from every blog post to relevant product pages
- Blog posts should include product schema where individual products are reviewed

### Technical Requirements
- [ ] Site search pages blocked from indexing (robots.txt or meta noindex)
- [ ] Cart and checkout pages not indexed
- [ ] Out-of-stock products: keep indexed with "unavailable" schema, not 404
- [ ] Product variant URLs use canonical to the primary variant
- [ ] Breadcrumbs on all pages (Home > Category > Subcategory > Product)
- [ ] XML sitemap includes all active product URLs
- [ ] Image sitemap for product photography

## Schema Checklist
- [ ] Product schema on every product page
- [ ] AggregateRating schema where reviews exist
- [ ] Offer schema with price, priceCurrency, availability
- [ ] BreadcrumbList on all pages
- [ ] Organization schema on homepage
- [ ] CollectionPage schema on category pages
