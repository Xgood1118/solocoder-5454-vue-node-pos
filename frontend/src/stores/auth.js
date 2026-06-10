import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('pos_user') || 'null'))

  const isLoggedIn = computed(() => !!user.value)
  const role = computed(() => user.value?.role || 'waiter')
  const isBoss = computed(() => user.value?.role === 'boss')
  const isManager = computed(() => user.value?.role === 'manager' || user.value?.role === 'boss')
  const isCashier = computed(() => ['cashier', 'manager', 'boss'].includes(user.value?.role))
  const canSeeCleanButton = computed(() => 
    ['cashier', 'manager', 'boss'].includes(user.value?.role)
  )

  function login(userData) {
    user.value = userData
    localStorage.setItem('pos_user', JSON.stringify(userData))
  }

  function logout() {
    user.value = null
    localStorage.removeItem('pos_user')
  }

  return {
    user,
    isLoggedIn,
    role,
    isBoss,
    isManager,
    isCashier,
    canSeeCleanButton,
    login,
    logout
  }
})
