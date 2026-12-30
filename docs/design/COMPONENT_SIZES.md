# Component sizes

Owner direction, 2026-12-23: go Origin-wide with social media component size practices. Controls were too large. This page is written so other Origin projects can copy the numbers.

## Scale

| Part | Size |
| --- | --- |
| Top bar | 52px on technical pages and 60px minimum in the Apps workspace. Both stay pinned. The brand mark matches the action-button height. |
| Bottom nav | Five destinations. Phone targets stay 44px tall. |
| Buttons, tabs, selects, menu rows | 32px tall, 14px text, 8px radius |
| Primary action | 36px tall |
| Icon buttons | 32px and 38px in the Apps toolbar. Toolbar and navigation use 22px Solar Bold Duotone glyphs and themed colors. |
| Search and text fields | 36px tall. On phones the text stays 16px so iOS does not zoom. |
| Message composer | 40px, growing to 132px |
| Chips | 24px. A chip you can press is 28px. |
| Dialog buttons | 32px. The main button is 36px. |
| Type | page title 20, card title 16, body 14, secondary 13, nothing under 12 |
| Cards | 16px padding, 12px on phones, 12px gaps, 12px radius |

## Touch

- Desktop: a control is at least 32px tall.
- Phone and tablet (899px and narrower): the tappable area is at least 44px. The painted control may be smaller when that 44px area is still the target. The Apps toolbar has 38px desktop controls and 44px phone controls.
- Dashboard action controls also use 44px targets when any available pointer is coarse, including wider touch-capable displays. Header reflow and phone input text sizing still follow the width breakpoint.
- A row that holds a checkbox or radio is as tall as its tappable area.
- Use Pierloom-styled fields, choice controls, and pickers in the interface. Keep native keyboard, form, and accessible-name semantics in the underlying controls. Use an in-flow choice panel on narrow screens when a platform dropdown would cover nearby actions.
- WCAG 2.2 AA asks for 24px. This scale stays above that.

## Where it lives

- Shared pages: the size variables and rules are the last layer of the current `status/common.v230-*.css`.
- Pages that do not load that file (`dashboard/public/index.html`, `status/login.html`, `status/index.html`) carry the same sizes in their own styles.
- `tests/visuals/test_component_sizes_browser.py` measures every visible control on each page and fails when one grows past the scale.

## How to copy it

1. Set the sizes once, as variables.
2. Change the rules that set sizes. Do not add a second rule on top of an old one.
3. Keep the tappable area at 44px on phones, even when the painted control is smaller.
4. Measure the running pages at desktop and phone widths before calling it done.
