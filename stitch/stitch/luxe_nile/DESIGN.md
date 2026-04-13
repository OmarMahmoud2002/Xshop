# Design System Strategy: The Digital Atelier

## 1. Overview & Creative North Star: "The Digital Atelier"
This design system is not a template; it is a curated editorial experience. Our Creative North Star, **The Digital Atelier**, treats every product as a masterpiece in a high-end gallery. By merging the architectural precision of Apple with the high-fashion editorial pacing of Zara, we move beyond "standard" e-commerce.

We break the "generic" look by embracing **Intentional Asymmetry**. Instead of a rigid, predictable grid, we use expansive white space (the "breath") and overlapping elements to create a sense of depth and luxury. The layout is RTL-first, ensuring that the natural flow of the Arabic script dictates the rhythm of the page, not the other way around.

---

## 2. Colors: Tonal Depth over Structural Lines
Our palette is rooted in the sophisticated contrast between `primary` (Deep Black) and `surface` (Soft Beige). 

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to section content. Boundaries must be defined solely through background color shifts or tonal transitions.
*   Use `surface-container-low` sections sitting against a `surface` background to define content blocks.
*   High-end design feels "limitless"; lines create boxes, while color shifts create spaces.

### Surface Hierarchy & Nesting
Treat the UI as physical layers of fine paper. 
*   **Base:** `surface` (#fafaf5) for the main canvas.
*   **Nesting:** Place a `surface-container-highest` (#e3e3de) card inside a `surface-container-low` (#f4f4ef) section to create organic importance without adding visual noise.

### The "Glass & Gradient" Rule
To elevate the experience, use **Glassmorphism** for floating elements (like persistent navigation or quick-buy bars). 
*   **Formula:** `surface_variant` at 70% opacity + `backdrop-blur: 20px`.
*   **Signature Textures:** For primary CTAs, utilize a subtle linear gradient from `primary` (#000000) to `primary_container` (#1c1b1b). This adds a "weighted" feel that flat black cannot achieve.

---

## 3. Typography: The Editorial Voice
Typography is the most critical asset in an Arabic-first system. We utilize **IBM Plex Sans Arabic** for its modern, architectural structure, ensuring perfect legibility and a premium feel.

*   **Display (manrope):** Reserved for high-impact editorial moments (e.g., "New Collection" or "Autumn '24"). The large scale (`display-lg`: 3.5rem) creates an authoritative, "magazine-style" feel.
*   **Headline (manrope):** Used for product titles and section headers. 
*   **Body (inter):** Optimized for the EGP currency and product descriptions. 
*   **Hierarchy:** Always pair a `display-md` headline with a `label-md` (all-caps/spaced if Latin, or bold weight if Arabic) to create the "Signature Header" look.

---

## 4. Elevation & Depth: Tonal Layering
We move away from the "shadow-heavy" look of the early 2010s. Depth is achieved through light and layering.

*   **The Layering Principle:** Stack `surface-container-lowest` cards on a `surface-container-low` background. This creates a "soft lift" that feels architectural.
*   **Ambient Shadows:** If a floating element (like a modal) requires a shadow, use: `box-shadow: 0 20px 40px rgba(26, 28, 25, 0.06)`. It should be a tinted shadow using the `on_surface` color, never a generic grey.
*   **The "Ghost Border" Fallback:** If accessibility requires a border, use the `outline_variant` token at **15% opacity**. It should be felt, not seen.
*   **RTL Motion:** All elevations and transitions should originate from the right. A drawer slides from the right; a hover state expands to the left.

---

## 5. Components: Precision & Grace

### Buttons
*   **Primary:** Solid `primary` (#000000) with `on_primary` (#ffffff) text. Corners: `xl` (0.75rem). Use wide horizontal padding to evoke luxury.
*   **Secondary:** `surface_container_highest` background with `on_surface` text. No border.
*   **Tertiary:** Text-only with a subtle `secondary` (#775a19) underline on hover.

### Cards (Product Grid)
*   **No Dividers:** Forbid the use of lines between cards. Use `0.75rem` (xl) corner radius and subtle background shifts.
*   **Image-First:** The product image should bleed to the edges of the container, using `surface_variant` as a placeholder "shimmer" effect.

### Input Fields
*   **Style:** Minimalist. Only a bottom-weighted `outline_variant` or a `surface_container_high` fill. 
*   **Arabic Focus:** Ensure the label and helper text are right-aligned, with the EGP currency prefix placed on the left side of the input (trailing position for RTL).

### Curated Navigation (Signature Component)
Instead of a standard "Hamburger" menu, use a **Floating Signature Bar** at the bottom of the mobile view using Glassmorphism. This puts the most important actions within thumb-reach while keeping the top of the screen clear for high-end photography.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use asymmetrical margins. For example, a 15% right margin and a 5% left margin can create a high-fashion editorial look.
*   **Do** use `secondary` (Muted Gold) sparingly. It is a "signal" color for rewards, exclusivity, or "Add to Cart" success states.
*   **Do** ensure that the EGP currency symbol (ج.م) is sized slightly smaller than the price numerals for a cleaner visual hierarchy.

### Don’t:
*   **Don't** use 100% opaque borders. They clutter the UI and scream "off-the-shelf template."
*   **Don't** crowd the interface. If you think you need more content, you probably need more white space instead.
*   **Don't** use standard "Drop Shadows." Use tonal shifts (`surface-container` tiers) to define height.
*   **Don't** mix more than two font weights on a single card. Keep it lean.