import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "localhost", // More secure - only bind to localhost
    port: 8080,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-slider', '@radix-ui/react-switch', '@radix-ui/react-toast']
        }
      }
    },
    // Enable source maps for production debugging (but not inline)
    sourcemap: process.env.NODE_ENV === 'production' ? 'hidden' : true,
  },
  plugins: [
    react(),
    // Add security headers plugin for development
    {
      name: 'security-headers',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // Security headers for development
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('X-Frame-Options', 'DENY');
          res.setHeader('X-XSS-Protection', '1; mode=block');
          res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
          
          // HTTPS redirect in production (for deployment behind proxy)
          if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] === 'http') {
            res.writeHead(301, { Location: `https://${req.headers.host}${req.url}` });
            res.end();
            return;
          }
          
          next();
        });
      }
    }
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
