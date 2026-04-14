<template>
  <div class="page">
    <div class="card">
      <template v-if="loading">
        <p>Загрузка...</p>
      </template>
      <template v-else-if="error">
        <h2>Ошибка</h2>
        <pre class="error">{{ error }}</pre>
        <a href="/">← Войти снова</a>
      </template>
      <template v-else>
        <h1>Вы вошли</h1>
        <h3>Данные пользователя (/me):</h3>
        <pre>{{ JSON.stringify(user, null, 2) }}</pre>
        <div class="actions">
          <button @click="$router.push('/roles')">Роли и политики</button>
          <button class="btn-secondary" @click="logout">Выйти</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const loading = ref(true);
const error = ref(null);
const user = ref(null);

onMounted(async () => {
  const res = await fetch('/api/v1/users/me', { credentials: 'include' });
  if (res.ok) {
    user.value = await res.json();
  } else {
    const err = await res.json().catch(() => ({ status: res.status }));
    error.value = JSON.stringify(err, null, 2);
  }
  loading.value = false;
});

async function logout() {
  await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
  window.location.href = 'https://auth-dev.nambagroup.net/application/o/back-office/end-session/';
}
</script>

<style scoped>
.page {
  font-family: sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f5f5f5;
}

.card {
  background: white;
  padding: 48px 56px;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.08);
  max-width: 500px;
  width: 100%;
}

pre {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  font-size: 13px;
  overflow: auto;
}

.error {
  color: red;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

button {
  padding: 12px 32px;
  background: #111;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
}

button:hover {
  background: #333;
}

.btn-secondary {
  background: white;
  color: #111;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #f5f5f5;
}
</style>
