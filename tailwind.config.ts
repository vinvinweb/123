import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#102235",
        steel: "#3e566d",
        sand: "#d9d1c3",
        accent: "#0f766e",
        signal: "#9a3412",
        operator: "#1d4ed8",
        execution: "#0f766e",
        panel: "#f4f1eb",
        night: "#0e1a2b"
      },
      boxShadow: {
        panel: "0 14px 50px rgba(16, 34, 53, 0.08)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(16,34,53,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(16,34,53,0.06) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
