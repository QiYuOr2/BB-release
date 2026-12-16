import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import App from './App.vue';
export { FAQS } from './data/siteContent';

export async function render(route: 'home' | 'design' = 'home'): Promise<string> {
  const app = createSSRApp(App, { initialRoute: route });
  return await renderToString(app);
}
