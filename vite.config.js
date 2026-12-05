import { defineConfig } from 'vite';

export default defineConfig({
    // Publish the intro video alongside the built application.
    publicDir: 'video',
    server: {
        host: true,
        port: 5173,
        proxy: {
            '/socket.io': {
                target: 'http://localhost:3000',
                ws: true,
            },
        },
    },
});
