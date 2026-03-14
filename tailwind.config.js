/** @type {import('tailwindcss').Config} */
module.exports = {
  // Enable class-based dark mode
  darkMode: ["class"],

  // Scan all component and page files
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],

  theme: {
    // ── Container ─────────────────────────────────────────────────────────────
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
        xl: "2.5rem",
        "2xl": "3rem",
      },
      screens: {
        sm:  "640px",
        md:  "768px",
        lg:  "1024px",
        xl:  "1280px",
        "2xl": "1400px",
      },
    },

    extend: {
      // ── PAWPURE Brand Colors ───────────────────────────────────────────────
      colors: {
        // Brand primitives
        brand: {
          primary:   "#111827",   // Deep charcoal
          secondary: "#F9FAFB",   // Off-white
          accent:    "#F97316",   // Warm orange
          muted:     "#6B7280",   // Cool gray
          light:     "#F3F4F6",
          dark:      "#030712",
        },

        // shadcn CSS variable tokens (must match globals.css)
        border:     "hsl(var(--border))",
        input:      "hsl(var(--input))",
        ring:       "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",

        primary: {
          DEFAULT:    "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT:    "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT:    "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT:    "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT:    "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT:    "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT:    "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        // Status colors
        success: {
          DEFAULT: "#16A34A",
          light:   "#DCFCE7",
          dark:    "#166534",
        },
        warning: {
          DEFAULT: "#D97706",
          light:   "#FEF3C7",
          dark:    "#92400E",
        },
        error: {
          DEFAULT: "#DC2626",
          light:   "#FEE2E2",
          dark:    "#991B1B",
        },
      },

      // ── Typography ─────────────────────────────────────────────────────────
      fontFamily: {
        sans:     ["var(--font-inter)",   "system-ui", "sans-serif"],
        heading:  ["var(--font-poppins)", "system-ui", "sans-serif"],
        mono:     ["ui-monospace", "SFMono-Regular", "monospace"],
      },

      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "1rem" }],
        xs:    ["0.75rem",  { lineHeight: "1rem" }],
        sm:    ["0.875rem", { lineHeight: "1.25rem" }],
        base:  ["1rem",     { lineHeight: "1.5rem" }],
        lg:    ["1.125rem", { lineHeight: "1.75rem" }],
        xl:    ["1.25rem",  { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem",   { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem",  { lineHeight: "2.5rem" }],
        "5xl": ["3rem",     { lineHeight: "1.15" }],
        "6xl": ["3.75rem",  { lineHeight: "1.1" }],
        "7xl": ["4.5rem",   { lineHeight: "1.05" }],
      },

      // ── Border Radius ──────────────────────────────────────────────────────
      // Maps to shadcn --radius CSS variable
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 16px)",
        full: "9999px",
      },

      // ── Spacing ────────────────────────────────────────────────────────────
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "92": "23rem",
        "128": "32rem",
      },

      // ── Animations ─────────────────────────────────────────────────────────
      keyframes: {
        // shadcn standard
        "accordion-down": {
          from: { height: "0" },
          to:   { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to:   { height: "0" },
        },
        // Custom PAWPURE animations
        "fade-in": {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-down": {
          from: { opacity: "0", transform: "translateY(-16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to:   { transform: "translateX(0)" },
        },
        "slide-out-right": {
          from: { transform: "translateX(0)" },
          to:   { transform: "translateX(100%)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.95)" },
          to:   { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-700px 0" },
          "100%": { backgroundPosition: "700px 0" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-4px)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.5" },
        },
      },

      animation: {
        "accordion-down":  "accordion-down 0.2s ease-out",
        "accordion-up":    "accordion-up 0.2s ease-out",
        "fade-in":         "fade-in 0.3s ease-out",
        "fade-in-up":      "fade-in-up 0.4s ease-out",
        "fade-in-down":    "fade-in-down 0.4s ease-out",
        "slide-in-right":  "slide-in-right 0.3s ease-out",
        "slide-out-right": "slide-out-right 0.3s ease-in",
        "scale-in":        "scale-in 0.2s ease-out",
        shimmer:           "shimmer 1.5s infinite linear",
        "bounce-subtle":   "bounce-subtle 2s ease-in-out infinite",
        pulse:             "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },

      // ── Box Shadows ────────────────────────────────────────────────────────
      boxShadow: {
        "card":    "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-md": "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.04)",
        "card-lg": "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.04)",
        "card-xl": "0 20px 25px -5px rgba(0,0,0,0.09), 0 10px 10px -5px rgba(0,0,0,0.03)",
        "inner-sm": "inset 0 1px 2px rgba(0,0,0,0.06)",
        "accent":  "0 4px 14px 0 rgba(249,115,22,0.35)",
      },

      // ── Screens ────────────────────────────────────────────────────────────
      screens: {
        xs: "475px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1400px",
      },

      // ── Transitions ────────────────────────────────────────────────────────
      transitionDuration: {
        250:  "250ms",
        350:  "350ms",
        400:  "400ms",
        600:  "600ms",
        800:  "800ms",
        1200: "1200ms",
      },

      // ── Z-index ────────────────────────────────────────────────────────────
      zIndex: {
        dropdown: "1000",
        sticky:   "1020",
        fixed:    "1030",
        modal:    "1050",
        popover:  "1060",
        tooltip:  "1070",
        toast:    "1080",
      },
    },
  },

  plugins: [
    require("tailwindcss-animate"),
  ],
};
