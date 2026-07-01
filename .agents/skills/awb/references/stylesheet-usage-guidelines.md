# Stylesheet Usage Guidelines

This document defines the strict mandate for all styling within the **AWB Validator** application. To maintain architectural integrity, theme consistency, and optimized performance, all CSS must follow these rules.

## 🚫 The Golden Rule: Single Source of Truth

**All styling must exclusively refer to `@src/app/globals.css`.**

* **NO local `.css` or `.module.css` files.** Do not create separate stylesheets for individual components or pages.
* **NO inline `style={{...}}` props** for anything other than dynamic, runtime-calculated values (e.g., a progress bar width).
* **NO hardcoded hex/rgb/hsl colors** in your components.

## 🛠 Implementation Strategies

### 1. Tailwind CSS 4 (Primary Method)
Use Tailwind utility classes for 99% of all styling. This is the most efficient way to interact with the design system defined in `globals.css`.

```tsx
// ✅ CORRECT: Using utility classes
<div className="bg-card text-card-foreground p-4 rounded-xl shadow-sm">
  <h1 className="text-xl font-bold text-primary">Title</h1>
</div>

// ❌ INCORRECT: Using arbitrary values or local CSS
<div style={{ backgroundColor: '#E2FDFF', padding: '16px' }}>
  <h1 className="my-custom-title">Title</h1>
</div>
```

### 2. CSS Variables (Theming)
For colors, spacing, and effects, always use the CSS variables defined in the `@theme` and `:root` blocks of `globals.css`. This ensures that dark mode and theming work automatically.

* **Colors:** `bg-primary`, `text-muted-foreground`, `border-border`, etc.
* **Radius:** `rounded-lg`, `rounded-2xl`, etc.
* **Shadows/Glows:** Utilize the custom variables like `var(--glow-primary)`.

### 3. Component Slots (`data-slot`)
The `globals.css` uses a powerful `[data-slot="..."]` pattern to provide consistent, high-end styling for complex components (cards, dialogs, inputs). Use these via Tailwind's arbitrary value support or by ensuring your components include the correct `data-slot` attribute.

* **Common Slots:** `card`, `dialog-content`, `input`, `button`, `select-trigger`.

```tsx
// Example of a custom component leveraging the 'card' slot
<div data-slot="card" className="p-6">
  <h2 className="text-lg">Card Content</h2>
</div>
```

### 4. Custom Utilities
Use the pre-defined `@utility` classes defined in `globals.css` for specialized visual effects:

* `glass-card`: For high-end glassmorphism effects.
* `glass-panel`: For semi-transparent, blurred panels.
* `neon-border`: For glowing borders.
* `neon-glow`: For strong neon light effects.
* `dashboard-panel`: For the standard dashboard container look.
* `cyber-title`: For stylized, gradient-based headings.

## 📋 Developer Checklist

- [ ] Did I use a Tailwind utility class instead of a hardcoded value?
- [ ] If I need a custom color, did I use a CSS variable from `globals.css` (e.g., `text-primary`)?
- [ ] Am I avoiding the creation of any new `.css` files?
- [ ] If I am styling a complex component, am I utilizing the `[data-slot]` pattern?
- [ ] For special effects (glass, neon), am I using the defined `@utility` classes?
- [ ] Does my component support dark mode automatically by using the correct theme variables?
