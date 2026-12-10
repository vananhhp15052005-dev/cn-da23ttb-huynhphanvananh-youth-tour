/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#15803d",
          light: "#22c55e",
          dark: "#166534",
        },
      },
    },
  },
  plugins: [],
};
