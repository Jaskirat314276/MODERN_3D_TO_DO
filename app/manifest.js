export default function manifest() {
  return {
    name: "Orbit — your todo list",
    short_name: "Orbit",
    description: "Cool, fast, beautiful todo app with calendar export.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0d16",
    theme_color: "#0a0d16",
    orientation: "portrait",
    categories: ["productivity", "lifestyle", "utilities"],
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any", purpose: "any maskable" },
    ],
  };
}
