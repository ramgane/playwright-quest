import react from '@vitejs/plugin-react';export default { plugins: [react()], server: { port: 3100, proxy: { '/api': 'http://localhost:5055' } } };
