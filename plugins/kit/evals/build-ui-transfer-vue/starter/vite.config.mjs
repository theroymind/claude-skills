import vue from "@vitejs/plugin-vue";

export default {
  plugins: [vue()],
  build: {
    rolldownOptions: {
      input: "src/main.ts",
      output: { format: "iife", entryFileNames: "app.js" },
    },
  },
};
