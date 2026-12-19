# Victory UI

Victory UI is a React design system for agentic interfaces: the parts an AI product needs and the parts every dashboard needs, in one visual language, as source files in your project. Its homepage is a working AI chat on your own model key.

## Why this design system?

- **Built for agent products.** Chat, thinking indicator, agent log, composer and sidebar, next to the tables, cards and forms around them.
- **Source, not a dependency.** Copy the component source into your project and change it there.
- **One visual language.** Figma first, 400+ semantic tokens, light and dark from the same classes.
- **Accessible by default.** React Aria Components underneath, Tailwind CSS v4 on top, no runtime CSS.
- **RTL Support.** Direction-aware layouts, keyboard navigation, and overlays for Arabic, Hebrew, and other right-to-left languages.
- **Agent guidance.** [Project rules](AGENTS.md) explain the components, tokens and type scale.

## What's in this repository

- The 44 base items as source: base components, application blocks, tokens and type scale. The catalogue is below.
- The extended library: 1,000 project-owned components at `/library`, built on the same tokens and type scale and kept in `components/extended`. Open a family to use the real component.
- The app: a chat at `/`, a dashboard with the two free charts, and sign-in and sign-up screens, all built from the components in this repository. Chat history stays in the visitor's browser. No database.
- `app/api/chat/route.ts`, which reads your key server-side and streams replies. The key never reaches the browser.

## Upstream credit

Victory UI includes adapted and matching [BoardUI](https://github.com/BoardUI/boardui)
code and assets, including parts of the base catalog and shared utilities.
[NOTICE](NOTICE) preserves the upstream BoardUI MIT notice.

## Bring your own key

One variable. The provider is read from the key itself:

| Key looks like | Provider | Default model |
| --- | --- | --- |
| `sk-ant-...` | Anthropic | claude-haiku-4-5 |
| `sk-or-...` | OpenRouter | openai/gpt-5-nano |
| `sk-...` | OpenAI | gpt-5.4-mini |
| `AIza...` | Google Gemini | gemini-2.5-flash |
| `vck_...` | Vercel AI Gateway | openai/gpt-5-nano |
| `gsk_...` | Groq | llama-3.3-70b-versatile |
| `xai-...` | xAI | grok-4-fast-non-reasoning |

Create the key with a spending limit where the provider offers one: OpenRouter can cap the credits a key may spend, OpenAI has usage limits per project. The key never reaches the browser, but the chat itself is open to anyone who has your URL, so the cap is what bounds the cost.

Set `CHAT_MODEL` to use a different model. For Mistral or DeepSeek, whose keys have no recognisable shape, add `AI_PROVIDER=mistral` or `AI_PROVIDER=deepseek`. For any OpenAI-compatible server (Ollama, LM Studio, vLLM, LiteLLM, Together) set `AI_BASE_URL` and `CHAT_MODEL`. Every provider's usual variable (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, ...) works too. See `.env.example`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then put your key in AI_API_KEY
npm run dev
```

## Extended library

`/library` is a project-owned library of **1,000 components in six chapters**, separate from the base catalog. It follows the same semantic tokens, composite type scale, focus treatment and reduced-motion rules as the base set.

- Browse six chapters — Foundations, Data, Media, Workspace, Business, Domains — then open a family to use its live specimens.
- Search names and descriptions across all 1,000 from metadata. Opening a family loads its live demos on demand.
- Source lives in `components/extended`, one file per family, with `*_SECTION` exports assigned to a chapter in `chapters.json`. See the [1,000-specimen milestone](components/extended/GOAL-1000.md).
- `components/extended/README.md` covers the conventions and how to add a family.
- Every specimen has a corner **Copy code** button. It copies the component with the imports and same-file declarations it needs. Run `npm run sources:extended` to regenerate the index, loader map and Copy code files in `public/sources`; builds also regenerate them.
- Verify with `npm run typecheck`, `npm run check:extended`, and `npm run check:sources`. The last check compiles every actual clipboard payload as a separate TSX module.

## Use components in another project

Start from a working example in `/catalog` (base components) or `/library` (extended specimens).

- For a base component, copy its file from [components/base](components/base) or [components/application](components/application).
- Paste an extended specimen from **Copy code** into its own `.tsx` module. The snippet includes the same-file constants, helpers and types it uses; see the [family file](components/extended) for context.
- Follow the imports: copy the referenced [foundations](components/foundations), [base components](components/base), [utilities](utils) and any assets you need. Match the `@/` alias or adjust the imports for your project.
- Include the required npm dependencies listed in [package.json](package.json). The styling expects Tailwind CSS v4 and the [global styles, theme tokens and type scale](styles). Check compilation and render the component in your app.

## RTL Support

Victory UI supports Arabic, Hebrew, and other right-to-left languages with the same component source. The app already uses `DirectionProvider` in `app/layout.tsx`. To switch the whole app to Arabic, change the document and provider together:

```tsx
import { DirectionProvider } from "@/components/foundations/direction/direction";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <DirectionProvider locale="ar">{children}</DirectionProvider>
      </body>
    </html>
  );
}
```

Keep the existing font classes, metadata, and theme script when updating your layout. Use `he` for Hebrew, or `en-US` with `dir="ltr"` for English. Choose a font with Arabic or Hebrew coverage. Nest providers for regions in another language; CSS direction alone does not configure React Aria keyboard navigation, calendars, or portalled menus.

In an existing project, copy the [direction foundation](components/foundations/direction/direction.tsx). Use logical styles such as `ps`/`pe`, `ms`/`me`, `start`/`end`, and `text-start`/`text-end` for your own layouts. Mirror navigation arrows and drawer motion, and pass `dir={useDirection()}` to custom portal roots. Keep email addresses, URLs, code, and OTP digits in LTR regions; their fields still align with the surrounding layout.

Translate labels, placeholders, and accessible names in your application's translation layer, and use `Intl` for dates, numbers, and currencies. The optional `template-copy` foundation provides `TemplateCopyProvider` for translating display copy. Direction and translation are configured separately; Chinese (`zh-CN`) uses LTR.

When working with an agent, ask it to read the `direction` component and usage examples, copy it as needed, and configure the matching document and provider locale. The rules in `AGENTS.md` and `.cursor/rules/victory-ui.mdc` include the direction conventions. For an older installation, preserve your customizations before refreshing component source and global styles.

See the [RTL setup guide and live Arabic/Hebrew examples](https://www.victoryui.dev/rtl).

The live examples use the actual Auth Card, Date Range Picker, Radio Cards, and Checkbox components. For example, these preferences show both checkbox states in Arabic:

```tsx
"use client";

import { DirectionProvider } from "@/components/foundations/direction/direction";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";

export function Preferences() {
  return (
    <DirectionProvider locale="ar">
      <div className="flex flex-col gap-4">
        <SegmentedControl aria-label="الفترة" defaultSelectedKeys={["weekly"]}>
          <SegmentedControlItem id="daily">يومي</SegmentedControlItem>
          <SegmentedControlItem id="weekly">أسبوعي</SegmentedControlItem>
          <SegmentedControlItem id="monthly">شهري</SegmentedControlItem>
          <SegmentedControlItem id="yearly">سنوي</SegmentedControlItem>
        </SegmentedControl>
        <Checkbox defaultSelected>إشعارات البريد الإلكتروني</Checkbox>
        <Checkbox>تحديثات المنتج</Checkbox>
      </div>
    </DirectionProvider>
  );
}
```

For Hebrew, use `locale="he"` with the labels `התראות בדוא״ל` and `עדכוני מוצר`. The first checkbox starts checked; the second starts unchecked. Both remain interactive and follow the provider's direction.


## Components

### Application blocks

Composed screens and panels: sidebars, chat, tables, settings, cards.

| Component | What it is |
| --- | --- |
| [Agent Chat](https://www.victoryui.dev/components/chat-starter) | A working chat app: app sidebar, streaming replies, thinking indicator, a composer pill with stop control, a chat-history rail with local thread switching, and a setup notice when no provider key is set. |
| [Agent Log](components/application/agent-log/agent-log.tsx) | Shared streaming-log machinery: the reveal ticker, the blur-in with its soft clipping edge, and the curved tree guide that draws itself. Behind Task List and Web Search. |
| [Agent Thinking](https://www.victoryui.dev/components/agent-thinking) | Agent thinking indicator for chat composers — dot wave, dot spin, stars, and infinity variants with a shimmering label and elapsed timer. |
| [App Shell](components/application/app-shell/app-shell.tsx) | Page frame for the chat starter: the sidebar, a phone drawer, and a titled content card, carrying the starter's own navigation so the sidebar only links to pages the app has. |
| [Auth Card](https://www.victoryui.dev/components/auth-card) | Sign-in and sign-up cards with social providers stacked with labels or inline as icons, plus email fields and a CTA. |
| [Composer Loader](https://www.victoryui.dev/components/composer-loader) | Loading state that wraps a chat composer — an iridescent light band orbiting the rim with a soft inward bloom, fading in while the agent works. |
| [Data Grid](https://www.victoryui.dev/components/data-grid) | Virtualized spreadsheet with editable cells, range selection, filters, resizable columns, undo and redo, summaries, and CSV export. |
| [Data Table](https://www.victoryui.dev/components/data-table) | TanStack-powered data table with sorting, selection, and pagination. |
| [Important Alerts Card](https://www.victoryui.dev/components/medical-profile) | Scrollable alert feed with tinted icon circles and date pills. |
| [Notification Center](https://www.victoryui.dev/components/notification-center) | Tabbed activity inbox with grouped notifications, unread state, avatars, status icons, and inline actions. |
| [Orders Chart Card](https://www.victoryui.dev/components/orders-chart-card) | Free chart card: a year of monthly orders as bars, this year beside last year for every month, with a count-up headline, delta chip and hover readout. |
| [Patient Info Card](https://www.victoryui.dev/components/medical-profile) | Profile card with avatar and label/value detail rows. |
| [Revenue Chart Card](https://www.victoryui.dev/components/revenue-chart-card) | Free chart card: a year of monthly revenue as an area against the year before, with a count-up headline, delta chip and hover readout per month. |
| [Settings Modal](https://www.victoryui.dev/components/settings-modal) | Controlled multi-page settings dialog with General, Profile, Tools, and Storage views. |
| [Sidebar](https://www.victoryui.dev/components/sidebar) | The floating dashboard sidebar with team menu, nav, announcement, and user menu. |
| [Stat Cards](https://www.victoryui.dev/components/stat-cards) | KPI stat card row with delta chips. |
| [Theme Toggle](https://www.victoryui.dev/components/theme-toggle) | Manual light/dark control with a click-origin reveal, local persistence, and no system-theme dependency. |

### Base components

The everyday building blocks.

| Component | What it is |
| --- | --- |
| [Announcement](https://www.victoryui.dev/components/announcement) | Dismissible announcement card used in the sidebar footer. |
| [Avatar](https://www.victoryui.dev/components/avatar) | Image or initials avatar in multiple sizes and tints. |
| [Badge](https://www.victoryui.dev/components/badge) | Counter pills and the Kbd shortcut hint. |
| [Breadcrumb](https://www.victoryui.dev/components/breadcrumb) | Icon-capable breadcrumb trail. |
| [Button](https://www.victoryui.dev/components/button) | Primary, secondary, ghost, and danger buttons in three sizes with icon support. |
| [Button Group](https://www.victoryui.dev/components/button-group) | Row of secondary-style buttons fused into one bordered control with hairline dividers and selectable items. |
| [Carousel](https://www.victoryui.dev/components/carousel) | Gallery carousel built on CSS scroll-snap: swipe, arrows and a position indicator. |
| [Checkbox](https://www.victoryui.dev/components/checkbox) | React Aria checkbox with animated tick and indeterminate state. |
| [Checkbox Card](https://www.victoryui.dev/components/checkbox) | Bordered selectable card driven by a checkbox. |
| [Chip](https://www.victoryui.dev/components/chip) | Status/delta chips in bold and soft variants across the accent palette. |
| [Close Button](https://www.victoryui.dev/components/close-button) | Compact dismiss button for banners, modals, and chips. |
| [Date Picker](https://www.victoryui.dev/components/date-picker) | Single-date picker with month navigation, built on React Aria. |
| [Date Range Picker](https://www.victoryui.dev/components/date-picker) | Two-month range picker sharing the date-picker chrome. |
| [Divider](https://www.victoryui.dev/components/divider) | Horizontal content divider with single-line, double-line, filled, and aligned variants. |
| [Dropdown](https://www.victoryui.dev/components/dropdown) | Composable popover menu (trigger, panel, groups, rows, dividers) built on React Aria — the recipe behind the sidebar team/account menus. |
| [File Upload](https://www.victoryui.dev/components/file-upload) | Drag-and-drop file upload with validation, animated progress, and a completion callback. |
| [Icon Button](https://www.victoryui.dev/components/icon-button) | Square icon-only button in two sizes. |
| [Input](https://www.victoryui.dev/components/input) | Text input with label, hint text, error states, and leading icon support. |
| [Input OTP](https://www.victoryui.dev/components/input-otp) | One-time-code field with a monospace box per digit, paste distribution and autofill support. |
| [Kbd](https://www.victoryui.dev/components/badge) | Keyboard shortcut hint pill. |
| [Link Button](https://www.victoryui.dev/components/link-button) | Inline text action styled like a link — primary/secondary variants, three sizes, icon support, renders <a> or <button>. |
| [Meeting Scheduler](https://www.victoryui.dev/components/date-picker) | Date + time-slot scheduler popover. |
| [Notification](https://www.victoryui.dev/components/notification) | Dismissible notification with status icons, avatars, action buttons, and timed countdown. |
| [Pagination](https://www.victoryui.dev/components/pagination) | Numbered pagination with prev/next and ellipsis collapsing. |
| [Radio](https://www.victoryui.dev/components/radio) | React Aria radio group with the gradient selected dot, two sizes, and the bare RadioDot glyph for menu rows. |
| [Radio Card](https://www.victoryui.dev/components/radio) | Bordered selectable card driven by a radio — the radio flavor of Checkbox Card. |
| [Segmented Control](https://www.victoryui.dev/components/segmented-control) | Pill-style segmented control (Weekly / Monthly / Yearly switchers). |
| [Select](https://www.victoryui.dev/components/select) | React Aria select with styled trigger, non-modal popover, and free-form item content. |
| [Slider](https://www.victoryui.dev/components/slider) | Single-value and min/max range sliders with exact-value bubbles and keyboard controls. |
| [Social Button](https://www.victoryui.dev/components/social-button) | Sign-in buttons for 24 providers, with brand logos, three colour treatments and an icon-only form. |
| [Status Dot](https://www.victoryui.dev/components/chip) | Colored status indicator dot used inside selects and tables. |
| [Switch](https://www.victoryui.dev/components/switch) | Skeuomorphic toggle switch in two sizes. |
| [Switch Card](https://www.victoryui.dev/components/switch) | Bordered settings row driven by a switch. |
| [Table](https://www.victoryui.dev/components/table) | Static table primitives matching the dashboard tables. |
| [Tabs](https://www.victoryui.dev/components/tabs) | Underline and pill tab variants built on React Aria. |
| [Textarea](https://www.victoryui.dev/components/textarea) | Multiline text field with auto-grow, character count, and Input's label, hint and states. |
| [Tooltip](https://www.victoryui.dev/components/tooltip) | Light-surface tooltip built on React Aria. |
| [Tree View](https://www.victoryui.dev/components/tree-view) | Nested folders and structured content with expandable branches, selection, guide lines, and keyboard navigation. |

### Foundations

Tokens, type scale, global styles, utilities, and the agent rules.

| Component | What it is |
| --- | --- |
| [Agent rules](.cursor/rules/victory-ui.mdc) | Always-on design rules for AI agents (semantic tokens, type scale, conventions), provided as a Cursor rule file. |
| [Agent runtime](https://www.victoryui.dev/components/chat-starter) | Streaming chat endpoint for agent templates: one AI_API_KEY from OpenAI, Anthropic, Google, OpenRouter, Groq, xAI or Vercel AI Gateway (or any OpenAI-compatible server by URL), a config probe for unconfigured deploys, and the message contract the Victory UI chat UI installs against. |
| [Chevron icons](https://www.victoryui.dev/components/dropdown) | Custom chevron glyphs (select caret, sortable table headers) matching the Figma strokes. |
| [cx utility](utils/cx.ts) | tailwind-merge wrapper aware of Victory UI's composite text styles, plus the sortCx helper. |
| [Direction Provider](https://www.victoryui.dev/rtl#direction-provider) | Locale and layout direction for RTL and LTR regions, React Aria interactions, and portals. |
| [Directional icons](utils/directional-icon.ts) | Mirrors navigation arrows and sidebar glyphs in RTL while preserving non-directional icons. |
| [Directional scrolling](utils/scroll-direction.ts) | Logical horizontal scroll offsets and item alignment for RTL and LTR carousels and tab strips. |
| [Global styles](styles/globals.css) | Tailwind entry css: dark-mode variant, base resets, component animations, and table styling. Imports theme.css and typography.css. |
| [Logo](components/foundations/brand/logo.tsx) | Victory UI brand mark placeholder — swap with your own logo component. |
| [Template copy](components/foundations/template-copy/template-copy.tsx) | Optional application translations for template labels, sample content, and accessible names, preserving identifiers and input values. |
| [Theme tokens](https://www.victoryui.dev/components/color) | Color primitives, semantic tokens (text/background/border/foreground/chart), radii, shadows, and button gradient utilities. |
| [Typography tokens](https://www.victoryui.dev/components/typography) | The full Figma type scale as composite text-{family}-{weight} Tailwind utilities. |
| [useCountUp hook](hooks/use-count-up.ts) | Animated rolling number hook used by chart headline figures. |
| [useDismissOnOutsidePress hook](utils/use-dismiss-on-outside-press.ts) | Closes React Aria popovers on outside press without swallowing the outside click. |
## Before going public

Requests bill to whoever owns the key, and anyone who has your URL can send them. Three ways to bound that, simplest first: create the key with a spending limit, turn on Vercel's deployment protection for a personal deployment, and put a rate limit in front of `/api/chat` before pointing the internet at it.

