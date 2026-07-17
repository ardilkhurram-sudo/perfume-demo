import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1A1420",       // deep plum-black background
        ink2: "#241C2C",      // slightly lifted panel background
        gold: "#B08D45",      // antique gold accent
        goldLight: "#D9BC7E",
        lavender: "#9686B8",  // smoky lavender note-accent
        parchment: "#EFE7DA", // warm ivory text
        parchmentDim: "#C9BFAF",
        rose: "#8C5A62",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        widest2: "0.35em",
      },
      backgroundImage: {
        "radial-fade": "radial-gradient(circle at 50% 0%, rgba(176,141,69,0.15), transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
