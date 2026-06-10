# Yalla Vamos 2030 Design System - Quick Reference

## 🎨 Color Palette

### Primary Colors (Yalla Vamos 2030)
```
Red         #E63946  ██ Dynamic & energetic
Green       #2A9D8F  ██ Professional & stable  
Yellow      #FFD60A  ██ Vibrant & celebratory
Blue        #457B9D  ██ Trust & reliability
Light Blue  #6BA3D4  ██ Sky & openness
```

### Neutral Colors
```
Navy        #0F172A  ██ Dark backgrounds
White       #FFFFFF  ██ Clean, minimal
Gray        #E5E7EB  ██ Subtle separators
```

### Usage in Components
- **Team Cards**: Red/Green gradient backgrounds
- **Hero Sections**: Yellow sun rays on navy
- **Accent Elements**: Teal badges and CTAs
- **Backgrounds**: Subtle gradient overlays
- **Hover States**: Color transitions

---

## 🏆 Visual Elements

### 1. Sun-Ray Pattern
- 8 radiating lines from center
- Used in decorative backgrounds
- Opacity: 0.5-0.7 for subtlety
- Colors: Yellow, green, or accent colors

```jsx
<SunRayPattern className="w-64 h-64 text-fifa-yellow opacity-5" />
```

### 2. Curved Organic Shapes
- Wave patterns (SVG quadratic bezier curves)
- Flowing, dynamic feel
- Used as decorative dividers

```jsx
<CurvedShape variant="wave" className="text-fifa-red opacity-10" />
```

### 3. Football-Inspired Graphics
- Concentric circles
- Pentagon patterns
- Radial dots

```jsx
<FootballCircle className="w-40 h-40 text-fifa-green opacity-20" />
```

---

## 📐 Layout Patterns

### Card Layouts
```
Standard Card: rounded-3xl border shadow-lg p-6
Premium Card: gradient bg + decorative SVG + hover effects
Team Card: flag + name + logo in column layout
```

### Grid Systems
```
Mobile:  grid-cols-1 (single column)
Tablet:  sm:grid-cols-2 (2-3 columns)
Desktop: lg:grid-cols-4 (4+ columns)
```

### Spacing
```
Small:   p-4 gap-3
Medium:  p-6 gap-4  
Large:   p-8 gap-6
```

---

## ✨ Animation Patterns

### Hover Effects
```
Scale:     hover:scale-105
Lift:      hover:-translate-y-1
Shadow:    hover:shadow-lg
Combined:  hover:scale-105 hover:shadow-lg hover:-translate-y-1
```

### Transitions
```
Fast:    transition-all duration-200
Medium:  transition-all duration-300
Smooth:  transition (default 150ms)
```

---

## 🎯 Component Examples

### Team Selection Card
```jsx
<button className={`
  group relative rounded-2xl 
  bg-gradient-to-br from-gray-50 to-fifa-lightGray p-4 
  hover:shadow-lg hover:-translate-y-1 transition transform
  border border-gray-100
`}>
  {/* Content */}
</button>
```

### Feature Card with Icon
```jsx
<div className={`
  rounded-3xl bg-white border border-gray-100 shadow-lg p-6
  hover:shadow-xl hover:border-fifa-teal/20 transition
`}>
  {/* Content */}
</div>
```

### Hero Section
```jsx
<div className={`
  bg-gradient-to-r from-fifa-red/20 via-fifa-green/20 to-fifa-yellow/20
  rounded-3xl p-8 relative overflow-hidden
`}>
  {/* Content */}
  <SunRayPattern className="absolute inset-0 opacity-5" />
</div>
```

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Use Case |
|-----------|-------|----------|
| Mobile   | < 640px | Single column, stacked layout |
| Tablet   | 640-1024px | 2-3 column grid |
| Desktop  | > 1024px | Full multi-column layout |

---

## 🔤 Typography Scale

| Type | Class | Use |
|------|-------|-----|
| H1 | `text-5xl font-extrabold` | Page title |
| H2 | `text-4xl font-bold` | Section title |
| H3 | `text-2xl font-bold` | Card title |
| H4 | `text-lg font-semibold` | List item |
| Body | `text-base` | Default text |
| Caption | `text-xs uppercase tracking-[0.2em]` | Labels |

---

## 🎨 Gradient Combinations

### Recommended Gradients
```
Red to Green:      from-fifa-red to-fifa-green
Green to Blue:     from-fifa-green to-fifa-blue
Yellow to Orange:  from-fifa-yellow to-fifa-orange
Cool Tones:        from-fifa-blue to-fifa-lightBlue
Warm Tones:        from-fifa-red to-fifa-orange
Subtle BG:         from-fifa-yellow/10 via-fifa-green/10 to-fifa-blue/10
```

---

## 🎯 Accessibility Tips

- ✅ Ensure 4.5:1 contrast ratio on text
- ✅ Use descriptive alt text for images
- ✅ Support keyboard navigation (Tab, Enter)
- ✅ Provide focus states (focus:ring-2)
- ✅ Use semantic HTML elements
- ✅ Add aria-labels for icons

---

## ⚡ Performance Optimization

- 📦 Optimize images (use CDN)
- 🔄 Lazy load below-fold content
- 🎨 Use CSS variables for theming
- 📉 Minimize SVG file sizes
- 💾 Cache API responses

---

## 🚀 Quick Start Command

```bash
# Backend setup
cd backend
npm run init-db
npm run seed-teams
npm run dev

# Frontend setup (new terminal)
cd frontend
npm start

# Access app
http://localhost:3000/teams
```

---

## 📚 Documentation Links

- **Teams API**: `/api/teams` (GET all)
- **Search Teams**: `/api/teams/search/:query`
- **Get by Code**: `/api/teams/code/:code`
- **Component Props**: See TeamSelection.jsx comments

---

**Last Updated**: June 2026
**Platform**: FIFA World Cup 2030 Ticket Booking
**Visual Identity**: Yalla Vamos 2030
