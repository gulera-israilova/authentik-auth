<template>
  <div class="page">
    <div class="card">
      <h1>Back Office</h1>
      <button @click="login">Войти через Authentik</button>
    </div>
  </div>
</template>

<script setup>
import { generateCodeVerifier, generateCodeChallenge } from '../pkce.js';

const CLIENT_ID = 'a6sYx1s86kanQTpO3hZajAQVzMqC4bOHrBv7PTWa';
const REDIRECT_URI = 'http://localhost:3006/auth/callback';

async function login() {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = crypto.randomUUID();

  sessionStorage.setItem('pkce_verifier', codeVerifier);
  sessionStorage.setItem('pkce_state', state);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: 'openid email profile',
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
  });

  window.location.href = `https://auth-dev.nambagroup.net/application/o/authorize/?${params}`;
}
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
</style>
