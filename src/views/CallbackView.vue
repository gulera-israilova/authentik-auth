<template>
  <div class="page">
    <div class="card">
      <p v-if="!error">Выполняется вход...</p>
      <pre v-else class="error">{{ error }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const CLIENT_ID = 'a6sYx1s86kanQTpO3hZajAQVzMqC4bOHrBv7PTWa';
const REDIRECT_URI = 'http://localhost:3006/auth/callback';

const error = ref(null);

onMounted(async () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  console.log('code:', code, 'state:', state);

  const savedState = sessionStorage.getItem('pkce_state');
  const codeVerifier = sessionStorage.getItem('pkce_verifier');

  sessionStorage.removeItem('pkce_state');
  sessionStorage.removeItem('pkce_verifier');

  if (!code || state !== savedState || !codeVerifier) {
    window.location.href = '/';
    return;
  }

  const tokenRes = await fetch('/application/o/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      client_id: CLIENT_ID,
      code_verifier: codeVerifier,
    }),
  });

  const tokenData = await tokenRes.json();

  console.log('tokenData:', tokenData);

  if (!tokenRes.ok) {
    error.value = JSON.stringify(tokenData, null, 2);
    return;
  }

  const loginRes = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ token: tokenData.access_token }),
  });

  if (!loginRes.ok) {
    const err = await loginRes.json();
    error.value = JSON.stringify(err, null, 2);
    return;
  }

  window.location.href = '/home';
});
</script>

<style scoped>
.page {
  font-family: sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  margin: 0;
  background: #f5f5f5;
}

.card {
  background: white;
  padding: 48px 56px;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.08);
  text-align: center;
  max-width: 500px;
  width: 100%;
}

.error {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  text-align: left;
  font-size: 13px;
  overflow: auto;
  color: red;
}
</style>
