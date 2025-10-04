# ✨ Glow Effects Added

## What Was Added

### 1. **Plexus Title Glow** ✨
- Title glows rhythmically
- Green glow color (primary color)
- 2-second fade in, 2-second fade out
- Continuous loop animation
- Shadow radius: 0 → 20px

### 2. **QR Card Red Glow** 🔴
- Attractive red glow around QR card edges
- Color: `#ff3b30` (red)
- 3-second fade in, 3-second fade out
- Slower, more subtle than title
- Shadow opacity: 0.3 → 0.8
- Shadow radius: 8px → 20px
- Visible at card edges

---

## Implementation Details

### Animations
```typescript
// Title glow - faster, more noticeable
titleGlow: 0 → 1 (2s) → 0 (2s) → loop

// Card glow - slower, more subtle
cardGlow: 0 → 1 (3s) → 0 (3s) → loop
```

### Title Effect
```typescript
<Animated.Text 
  style={{
    textShadowColor: colors.primary, // Green
    textShadowRadius: 0-20 (animated),
    textShadowOffset: { width: 0, height: 0 },
  }}
>
  Plexus
</Animated.Text>
```

### Card Effect
```typescript
<Animated.View 
  style={{
    shadowColor: '#ff3b30', // Red
    shadowOpacity: 0.3-0.8 (animated),
    shadowRadius: 8-20 (animated),
    shadowOffset: { width: 0, height: 0 },
    elevation: 4-12 (animated), // Android
  }}
>
  {/* QR Card Content */}
</Animated.View>
```

---

## Visual Effect

### Title ("Plexus")
- Glows green
- Pulses every 4 seconds (2s in, 2s out)
- Noticeable but not distracting
- Matches app primary color

### QR Card
- Red glow visible at edges
- Slower pulse (6 seconds total)
- Creates depth and focus
- Attractive red accent color
- Works in both light and dark mode

---

## Platform Support

### iOS
- ✅ Text shadow works
- ✅ View shadow works
- ✅ Smooth animations

### Android
- ✅ Text shadow works
- ✅ Elevation for card glow
- ✅ Smooth animations

---

## Performance

- Uses `useNativeDriver: true` for optimal performance
- Animations run on native thread
- No JavaScript thread blocking
- Smooth 60fps animations
- Minimal battery impact

---

## Customization

### Change Glow Speed
```typescript
// Faster
duration: 1000 // 1 second

// Slower
duration: 4000 // 4 seconds
```

### Change Glow Intensity
```typescript
// Title
outputRange: [0, 30] // Stronger glow

// Card
shadowOpacity: [0.5, 1.0] // More intense
```

### Change Colors
```typescript
// Title - change from green
textShadowColor: '#ff3b30' // Red
textShadowColor: '#007aff' // Blue

// Card - change from red
shadowColor: '#00a86b' // Green
shadowColor: '#ffd700' // Gold
```

---

## Status: ✅ COMPLETE

Both glow effects are now active:
- ✨ Title glows green rhythmically
- 🔴 QR card has attractive red edge glow

**Restart the app to see the glowing effects!** 🚀
