import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { cream:"#FBF7F0", ivory:"#FFFDF8", beige:"#EADDCB", sand:"#D8C3A5", gold:"#B08D57", cocoa:"#4A3728", rose:"#C9A0A0", blush:"#F3E2DC" },
    fontFamily: { serif:["Georgia","'Times New Roman'","serif"], sans:["system-ui","-apple-system","Segoe UI","sans-serif"] },
  }},
  plugins: [],
} satisfies Config;
