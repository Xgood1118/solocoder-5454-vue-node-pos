<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <h1>餐厅收银系统</h1>
        <p>请登录以继续</p>
      </div>

      <div class="login-form">
        <div class="form-group">
          <label>账号</label>
          <input 
            type="text" 
            v-model="loginForm.id" 
            placeholder="请输入账号"
            @keyup.enter="handleLogin"
          />
        </div>

        <div class="form-group">
          <label>密码</label>
          <input 
            type="password" 
            v-model="loginForm.password" 
            placeholder="请输入密码"
            @keyup.enter="handleLogin"
          />
        </div>

        <button 
          class="btn btn-primary login-btn" 
          @click="handleLogin"
          :disabled="loading"
        >
          {{ loading ? '登录中...' : '登录' }}
        </button>

        <div class="error-msg" v-if="errorMsg">{{ errorMsg }}</div>
      </div>

      <div class="quick-login">
        <p>快速登录（测试用）：</p>
        <div class="quick-buttons">
          <button class="quick-btn" @click="quickLogin('boss')">老板</button>
          <button class="quick-btn" @click="quickLogin('manager')">主管</button>
          <button class="quick-btn" @click="quickLogin('cashier')">收银</button>
          <button class="quick-btn" @click="quickLogin('waiter1')">服务员</button>
        </div>
      </div>

      <div class="back-link">
        <a href="javascript:void(0)" @click="goBack">← 返回服务员模式</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authApi } from '../api'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loginForm = reactive({
  id: '',
  password: ''
})
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  if (!loginForm.id || !loginForm.password) {
    errorMsg.value = '请输入账号和密码'
    return
  }

  loading.value = true
  errorMsg.value = ''

  try {
    const user = await authApi.login(loginForm.id, loginForm.password)
    authStore.login(user)
    
    const redirect = route.query.redirect || '/admin'
    router.push(redirect)
  } catch (e) {
    errorMsg.value = e.error || '登录失败'
  } finally {
    loading.value = false
  }
}

function quickLogin(id) {
  loginForm.id = id
  loginForm.password = '123456'
  handleLogin()
}

function goBack() {
  router.push('/waiter')
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ffc107 100%);
}

.login-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  font-size: 26px;
  color: #333;
  margin-bottom: 8px;
}

.login-header p {
  color: #999;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.form-group input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
}

.form-group input:focus {
  border-color: #ff6b35;
}

.login-btn {
  width: 100%;
  padding: 14px;
  font-size: 16px;
  margin-top: 8px;
}

.error-msg {
  color: #ff4d4f;
  font-size: 13px;
  margin-top: 12px;
  text-align: center;
}

.quick-login {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.quick-login p {
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
}

.quick-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-btn {
  flex: 1;
  min-width: 70px;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 6px;
  font-size: 13px;
  color: #666;
}

.quick-btn:hover {
  background: #fff3e8;
  color: #ff6b35;
}

.back-link {
  text-align: center;
  margin-top: 20px;
}

.back-link a {
  color: #999;
  font-size: 13px;
  text-decoration: none;
}

.back-link a:hover {
  color: #ff6b35;
}
</style>
