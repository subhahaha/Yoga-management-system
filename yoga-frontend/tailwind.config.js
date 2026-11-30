module.exports = {
  content: ["./app/**/*.js", "./components/**/*.js"],
  theme: {
    extend: {
      colors: {
        mist: "#eef2f3",
        ink: "#1f2d33",
        pine: { DEFAULT: "#2f5d50", dark: "#244a40", soft: "#dbe8e3" },
        marigold: "#e0a030",
      },
      fontFamily: {
        sans: ["Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Georgia", "Cambria", "serif"],
      },
    },
  },
  plugins: [],
};
