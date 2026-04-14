import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import LoginView from './views/LoginView.vue';
import CallbackView from './views/CallbackView.vue';
import HomeView from './views/HomeView.vue';
import RolesView from './views/RolesView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: LoginView },
    { path: '/home', component: HomeView },
    { path: '/roles', component: RolesView },
    { path: '/auth/callback', component: CallbackView },
  ],
});

createApp(App).use(router).mount('#app');
