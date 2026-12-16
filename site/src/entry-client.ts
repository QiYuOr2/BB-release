import { inject } from '@vercel/analytics';
import { createSSRApp } from 'vue';
import App from './App.vue';
import './styles/tokens.css';
import './styles/main.css';

inject();

const app = createSSRApp(App);
app.mount('#app');
