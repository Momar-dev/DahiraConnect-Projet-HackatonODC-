/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dahira: {
          light: '#E6F4EA',   // Vert clair (très doux, idéal pour les fonds et badges)
          primary: '#1A6B3C', // Vert principal (le vert islamique de base)
          dark: '#104325',    // Vert foncé (idéal pour les survols, textes et contrastes)
        }
      }
    },
  },
  plugins: [],
}
