// theme.js
import { createTheme } from "@mui/material/styles";

const getTheme = (mode) => {
  if (mode !== 'light' && mode !== 'dark') mode = 'dark'; // حماية إضافية
  return createTheme({
    palette: {
      mode,
      primary: { main: "#00d2ff" },
      secondary: { main: "#9d50bb" },
      ...(mode === "dark"
        ? {
            background: { default: "#0a1929", paper: "#132f4c" },
            text: { primary: "#ffffff", secondary: "#b0bec5" },
          }
        : {
            background: { default: "#f4f6f8", paper: "#ffffff" },
            text: { primary: "#0a1929", secondary: "#3a4b5c" },
          }),
    },
    typography: { fontFamily: "Cairo, sans-serif" },
    direction: "rtl",
  });
}
export default getTheme;