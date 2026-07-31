/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#141A26",
        brand: { DEFAULT: "#0E7C66", dark: "#0A5C4C", light: "#E6F4F1" },
        accent: "#F2A93B"
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "'Noto Nastaliq Urdu'", "'Noto Naskh Arabic'", "sans-serif"]
      }
    }
  },
  plugins: []
};
