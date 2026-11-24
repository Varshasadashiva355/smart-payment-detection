import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Default to "nude" as requested by the user: "for ui/ux design add nude color it looks decent and standard"
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("spd_theme") || "nude";
  });

  useEffect(() => {
    localStorage.setItem("spd_theme", theme);
    const root = document.documentElement;
    root.classList.remove("nude-theme", "dark", "warm-dark");
    if (theme === "nude") {
      root.classList.add("nude-theme");
    } else if (theme === "dark") {
      root.classList.add("dark");
    } else if (theme === "warm_dark") {
      root.classList.add("warm-dark", "dark");
    }
  }, [theme]);

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: toggleTheme, isNude: theme === "nude" }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: "nude",
      setTheme: () => {},
      isNude: true
    };
  }
  return context;
};