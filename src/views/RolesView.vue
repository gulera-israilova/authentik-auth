<template>
  <div class="page">
    <div class="container">
      <div class="header">
        <h1>Роли и политики</h1>
        <div class="tabs">
          <button :class="['tab', activeTab === 'roles' && 'tab--active']" @click="activeTab = 'roles'">Роли</button>
          <button :class="['tab', activeTab === 'policies' && 'tab--active']" @click="activeTab = 'policies'">Политики</button>
        </div>
      </div>

      <!-- ROLES TAB -->
      <template v-if="activeTab === 'roles'">
        <div class="section">
          <div class="section-header">
            <h2>Создать роль</h2>
          </div>
          <form class="form" @submit.prevent="createRole">
            <div class="form-row">
              <div class="field">
                <label>ID роли</label>
                <input v-model="roleForm.id" placeholder="например: support_agent" />
                <span class="hint">только строчные буквы и _</span>
              </div>
              <div class="field">
                <label>Название</label>
                <input v-model="roleForm.name" placeholder="например: Агент поддержки" />
              </div>
            </div>

            <div class="field">
              <label>Пермишены</label>
              <div class="permissions-grid">
                <div v-for="group in permissionGroups" :key="group.type" class="perm-group">
                  <div class="perm-group-title">{{ group.type }}</div>
                  <label v-for="perm in group.items" :key="perm.id" class="perm-item">
                    <input type="checkbox" :value="perm.id" v-model="roleForm.permissionIds" />
                    {{ perm.id }}
                  </label>
                </div>
              </div>
            </div>

            <div v-if="createError" class="error">{{ createError }}</div>
            <button type="submit" :disabled="creating">
              {{ creating ? 'Создание...' : 'Создать роль' }}
            </button>
          </form>
        </div>

        <div class="section">
          <h2>Список ролей</h2>
          <div v-if="rolesLoading">Загрузка...</div>
          <table v-else class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Пермишены</th>
                <th>Всего доступно</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="role in roles" :key="role.id">
                <td><code>{{ role.id }}</code></td>
                <td>{{ role.name }}</td>
                <td>{{ role.permissionCount }}</td>
                <td>{{ role.totalPermissionCount }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- POLICIES TAB -->
      <template v-if="activeTab === 'policies'">
        <div class="section">
          <div class="section-header">
            <h2>Политики доступа</h2>
            <button class="btn-outline" @click="showPolicyModal = true">+ Добавить</button>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th>Субъект</th>
                <th>Действие</th>
                <th>Ресурс</th>
                <th>Эффект</th>
                <th>Приоритет</th>
                <th>Условие</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="policy in policies" :key="policy.id">
                <td><code>{{ policy.subjectType }}: {{ policy.subjectId }}</code></td>
                <td><code>{{ policy.action }}</code></td>
                <td><code>{{ policy.resource }}: {{ policy.resourceId ?? 'any' }}</code></td>
                <td>
                  <span :class="['badge', policy.effect === 'allow' ? 'badge--allow' : 'badge--deny']">
                    {{ policy.effect }}
                  </span>
                </td>
                <td>{{ policy.priority }}</td>
                <td>
                  <code v-if="policy.condition">{{ JSON.stringify(policy.condition) }}</code>
                  <span v-else class="muted">—</span>
                </td>
              </tr>
              <tr v-if="!policies.length">
                <td colspan="6" class="muted center">Политик нет</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>

    <!-- POLICY MODAL -->
    <div v-if="showPolicyModal" class="modal-overlay" @click.self="showPolicyModal = false">
      <div class="modal">
        <div class="modal-header">
          <h2>Новая политика</h2>
          <button class="close" @click="showPolicyModal = false">✕</button>
        </div>

        <form class="form" @submit.prevent="createPolicy">
          <div class="form-row">
            <div class="field">
              <label>Тип субъекта</label>
              <select v-model="policyForm.subjectType">
                <option value="role">role</option>
                <option value="user">user</option>
              </select>
            </div>
            <div class="field">
              <label>ID субъекта</label>
              <input v-model="policyForm.subjectId" placeholder="например: manager" />
            </div>
          </div>

          <div class="field">
            <label>Действие</label>
            <select v-model="policyForm.action">
              <option value="assign_role">assign_role</option>
              <option value="block_user">block_user</option>
              <option value="unblock_user">unblock_user</option>
            </select>
          </div>

          <div class="form-row">
            <div class="field">
              <label>Тип ресурса</label>
              <select v-model="policyForm.resource">
                <option value="role">role</option>
                <option value="user">user</option>
              </select>
            </div>
            <div class="field">
              <label>ID ресурса <span class="muted">(пусто = любой)</span></label>
              <input v-model="policyForm.resourceId" placeholder="или оставь пустым" />
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label>Эффект</label>
              <select v-model="policyForm.effect">
                <option value="allow">allow</option>
                <option value="deny">deny</option>
              </select>
            </div>
            <div class="field">
              <label>Приоритет</label>
              <input v-model.number="policyForm.priority" type="number" placeholder="0" />
            </div>
          </div>

          <div class="field">
            <label>Условие <span class="muted">(JSON, необязательно)</span></label>
            <textarea v-model="policyForm.condition" placeholder='{"target_has_roles": ["admin"]}' rows="3"></textarea>
          </div>

          <div v-if="policyError" class="error">{{ policyError }}</div>

          <div class="modal-actions">
            <button type="button" class="btn-outline" @click="showPolicyModal = false">Отмена</button>
            <button type="submit" :disabled="policyCreating">
              {{ policyCreating ? 'Сохранение...' : 'Сохранить' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const activeTab = ref('roles');
const rolesLoading = ref(false);
const roles = ref([]);
const permissionGroups = ref([]);
const policies = ref([]);
const showPolicyModal = ref(false);
const creating = ref(false);
const createError = ref(null);
const policyCreating = ref(false);
const policyError = ref(null);

const roleForm = ref({ id: '', name: '', permissionIds: [] });
const policyForm = ref({
  subjectType: 'role',
  subjectId: '',
  action: 'assign_role',
  resource: 'role',
  resourceId: '',
  effect: 'allow',
  priority: 0,
  condition: '',
});

onMounted(async () => {
  await Promise.all([loadRoles(), loadPermissions(), loadPolicies()]);
});

async function loadPolicies() {
  const res = await fetch('/api/v1/policies', { credentials: 'include' });
  if (res.ok) policies.value = await res.json();
}

async function loadRoles() {
  rolesLoading.value = true;
  const res = await fetch('/api/v1/roles', { credentials: 'include' });
  if (res.ok) roles.value = await res.json();
  rolesLoading.value = false;
}

async function loadPermissions() {
  const res = await fetch('/api/v1/permissions', { credentials: 'include' });
  if (!res.ok) return;
  const perms = await res.json();
  const groups = {};
  for (const p of perms) {
    if (!groups[p.type]) groups[p.type] = { type: p.type, items: [] };
    groups[p.type].items.push(p);
  }
  permissionGroups.value = Object.values(groups);
}

async function createRole() {
  createError.value = null;
  creating.value = true;
  const res = await fetch('/api/v1/roles', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: roleForm.value.id,
      name: roleForm.value.name,
      permissionIds: roleForm.value.permissionIds,
    }),
  });
  if (res.ok) {
    roleForm.value = { id: '', name: '', permissionIds: [] };
    await loadRoles();
  } else {
    const err = await res.json().catch(() => ({}));
    createError.value = err.message ?? 'Ошибка при создании';
  }
  creating.value = false;
}

async function createPolicy() {
  policyError.value = null;
  policyCreating.value = true;

  let condition = null;
  if (policyForm.value.condition.trim()) {
    try {
      condition = JSON.parse(policyForm.value.condition);
    } catch {
      policyError.value = 'Невалидный JSON в поле Условие';
      policyCreating.value = false;
      return;
    }
  }

  const res = await fetch('/api/v1/policies', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subjectType: policyForm.value.subjectType,
      subjectId: policyForm.value.subjectId,
      action: policyForm.value.action,
      resource: policyForm.value.resource,
      resourceId: policyForm.value.resourceId || null,
      effect: policyForm.value.effect,
      priority: policyForm.value.priority,
      condition,
    }),
  });

  if (res.ok) {
    const created = await res.json();
    policies.value.push(created);
    showPolicyModal.value = false;
    policyForm.value = { subjectType: 'role', subjectId: '', action: 'assign_role', resource: 'role', resourceId: '', effect: 'allow', priority: 0, condition: '' };
  } else {
    const err = await res.json().catch(() => ({}));
    policyError.value = err.message ?? 'Ошибка при сохранении';
  }
  policyCreating.value = false;
}
</script>

<style scoped>
.page {
  font-family: sans-serif;
  min-height: 100vh;
  background: #f5f5f5;
  padding: 32px 24px;
}

.container {
  max-width: 960px;
  margin: 0 auto;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.header h1 {
  margin: 0;
}

.tabs {
  display: flex;
  gap: 8px;
}

.tab {
  padding: 8px 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 14px;
}

.tab--active {
  background: #111;
  color: white;
  border-color: #111;
}

.section {
  background: white;
  border-radius: 12px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
}

h2 {
  margin: 0 0 20px;
  font-size: 18px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.field label {
  font-size: 13px;
  font-weight: 500;
  color: #444;
}

.field textarea,
.field input,
.field select {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.field textarea:focus,
.field textarea {
  resize: vertical;
  font-family: monospace;
  font-size: 13px;
}

.field input:focus,
.field select:focus {
  border-color: #111;
}

.hint {
  font-size: 12px;
  color: #999;
}

.permissions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #eee;
}

.perm-group-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #888;
  margin-bottom: 8px;
}

.perm-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
  margin-bottom: 4px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.table th {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 2px solid #eee;
  font-size: 12px;
  text-transform: uppercase;
  color: #888;
}

.table td {
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.table tr:last-child td {
  border-bottom: none;
}

code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}

.badge {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.badge--allow {
  background: #e6f4ea;
  color: #2d7a3a;
}

.badge--deny {
  background: #fce8e8;
  color: #c62828;
}

.muted {
  color: #aaa;
  font-size: 13px;
}

.center {
  text-align: center;
  padding: 32px;
}

button[type="submit"] {
  padding: 12px 32px;
  background: #111;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
}

button[type="submit"]:hover {
  background: #333;
}

button[type="submit"]:disabled {
  background: #999;
  cursor: not-allowed;
}

.btn-outline {
  padding: 8px 20px;
  background: white;
  border: 1px solid #111;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.btn-outline:hover {
  background: #f5f5f5;
}

.error {
  color: #c62828;
  font-size: 13px;
  margin-bottom: 12px;
  padding: 10px;
  background: #fce8e8;
  border-radius: 6px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 32px;
  width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0,0,0,0.16);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.modal-header h2 {
  margin: 0;
}

.close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #888;
  padding: 4px 8px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
</style>
