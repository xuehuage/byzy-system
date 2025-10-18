/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                primary: '#1677ff',
                primaryDark: '#0F52C1',
            },
            fontFamily: {
                inter: ['Inter', 'system-ui', 'sans-serif']
            },
            backgroundImage: {
                'pattern': "url('/src/assets/bg-pattern.svg')"
            }
        }
    },
    plugins: []
}
