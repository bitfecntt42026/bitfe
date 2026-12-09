/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./app-core.js",
    "./*.js",
    "./features/*.js"
  ],
  safelist: [
    {
      pattern: /^(bg|text|border)-(emerald|amber|rose|sky|red|indigo|orange|yellow|green|teal|slate|gray)-(50|100|200|300|500|600|700|800|900)$/
    },
    "shadow-xs",
    "shadow-2xs",
    "outline-hidden",
    "focus:outline-hidden",
    "hidden",
    "block",
    "flex",
    "grid"
  ],
  theme: {
    extend: {}
  },
  plugins: []
};
