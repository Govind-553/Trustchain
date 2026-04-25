/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#6366f1",
        secondary: "#0ea5e9",
        danger: "#ef4444",
        success: "#22c55e",
        warn: "#f59e0b",
      },
    },
  },
  plugins: [],
}
