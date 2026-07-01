# Zebra TC-26 UI/UX Design Principles

This document outlines the specific design principles for developing the mobile view of the **AWB Validator** application, optimized for the **Zebra TC-26** handheld device.

## 📱 Device Overview

The Zebra TC-26 is an enterprise-grade, rugged mobile computer designed for high-intensity industrial environments like warehouses and logistics centers.

## 🎯 Core Design Principles

### 1. Visual Design & Legibility
*   **High Contrast is Mandatory:** Use high-contrast color palettes to ensure readability in both dim warehouse lighting and bright outdoor sunlight.
*   **Bold Typography:** Avoid ultra-fine fonts. Use larger, bolder typography for primary information to accommodate the 720p (1280 x 720) resolution on a 5-inch screen.
*   **Simplified Visuals:** Avoid complex backgrounds, heavy shadows, or intricate patterns that can clutter the interface and impact perceived performance.
*   **Theme Support:** Leverage `next-themes` to provide Dark and Light mode options, allowing workers to adapt the interface to their specific environment (e.g., dark warehouse vs. bright outdoors).

### 2. Touch & Interaction (optimized for shadcn/ui)
*   **Large Touch Targets:** Design all buttons and interactive elements with generous padding. **Avoid `size="sm"` or default sizes in shadcn/ui.** Use `size="lg"` for `<Button />` components to accommodate **glove-touch** capabilities and less precise interaction.
*   **Generous Spacing:** Use substantial gaps between interactive elements (e.g., `gap-4` or `gap-6`) to prevent accidental taps in fast-paced environments.
*   **The "Thumb Zone" Ergonomics:** Optimize the layout for one-handed operation. Place critical action buttons (e.g., "Confirm", "Scan Next", "Submit") within the natural reach of a thumb, typically in the bottom or middle-bottom area of the screen.
*   **Simplified Components:** Avoid complex, small components like tiny Date Pickers or narrow Select dropdowns. Prefer **Full-screen Dialogs** or **Native HTML Inputs** (e.g., `<input type="date" />`) for easier interaction.

### 3. Scanning Integration & Hardware Management
*   **Scanner as Keyboard Wedge:** The TC-26 scanner acts as a keyboard. The UI must be designed to handle rapid text injection.
*   **Auto-Focus Management:** Ensure `<Input />` components have robust focus management. The cursor should automatically return to the relevant input field after a scan or form submission to enable continuous workflow without screen touching.
*   **Debounced Input:** Use debouncing techniques for any real-time search or database queries triggered by scanning to handle the high-speed string injection from the hardware scanner.
*   **Instant Visual Feedback:** Provide immediate, unambiguous visual cues upon a successful scan (e.g., color changes, icons, or brief overlays).
*   **Unambiguous Error States:** If a scan fails, provide clear, high-contrast error messages (e.g., red background or large error icon) that are immediately recognizable.

### 4. Performance & Reliability (optimized for Next.js)
*   **Prioritize Snappiness:** The TC-26 has mid-range processing power (Snapdragon 660, 3-4GB RAM). A "snappy" interface is more important than a "fancy" one.
*   **Maximize Server Components:** Use Next.js **Server Components** to the fullest extent for rendering and data fetching to offload as much processing as possible from the client device.
*   **Minimize Animations:** Reduce or disable non-essential CSS/Framer Motion animations (e.g., slow fade-ins) to ensure the application remains highly responsive.
*   **Error Prevention & Recovery:** In high-stress environments, errors are costly. Use confirmation dialogs for destructive actions and provide easy "Undo" or "Back" options.
*   **Connectivity Awareness:** The app should gracefully handle connectivity transitions (Wi-Fi to 4G/LTE) and clearly indicate the connection state to the user.

## 🛠 Implementation Checklist for Developers

| Feature | Implementation Strategy |
| :--- | :--- |
| **Viewport & Layout** | Optimize for 360 x 640px (Tailwind base). Use single-column layouts and avoid excessive whitespace. |
| **Buttons** | Use shadcn `size="lg"`. |
| **Spacing** | Use `gap-4` or `gap-6` for interactive element grouping. |
| **Typography** | Use `text-lg` or `text-xl` for primary labels and values. |
| **Inputs** | Use large, easy-to-tap fields with robust auto-focus management. |
| **Scanning** | Implement debouncing and focus management for "Keyboard Wedge" input. |
| **Performance** | Use Server Components; minimize client-side animations. |
| **Theme** | Implement Dark/Light mode via `next-themes`. |
| **Dialogs** | Use Full-screen Dialogs for complex selections. |
