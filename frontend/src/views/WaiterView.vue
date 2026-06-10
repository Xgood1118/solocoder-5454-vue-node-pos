<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">桌台总览</div>
      <div class="header-right">
        <span class="waiter-name">{{ waiterName }}</span>
        <button class="btn btn-secondary" @click="goToCashier">收银台</button>
      </div>
    </div>

    <div class="tabs">
      <div 
        v-for="area in areas" 
        :key="area.key"
        :class="['tab', { active: activeArea === area.key }]"
        @click="activeArea = area.key"
      >
        {{ area.name }}
        <span class="tab-count">{{ getAreaCount(area.key) }}</span>
      </div>
    </div>

    <div class="page-content">
      <div class="table-grid">
        <div 
          v-for="table in filteredTables" 
          :key="table.id"
          :class="['table-card', `status-${table.status}`]"
          @click="handleTableClick(table)"
        >
          <div class="table-number">{{ table.tableNumber }}</div>
          <div class="table-info">
            <span class="capacity">{{ table.capacity }}人</span>
            <span :class="['status-badge', table.status]">{{ table.statusName }}</span>
          </div>
          <div class="table-amount" v-if="table.status === 'ordered'">
            ¥{{ getTableAmount(table.id) }}
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-nav">
      <div class="nav-item active">
        <span class="nav-icon">🍽️</span>
        <span>点单</span>
      </div>
      <div class="nav-item" @click="goToKDS">
        <span class="nav-icon">👨‍🍳</span>
        <span>后厨</span>
      </div>
      <div class="nav-item" @click="goToLogin">
        <span class="nav-icon">👤</span>
        <span>我的</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { tableApi, orderApi } from '../api'

const router = useRouter()
const tables = ref([])
const activeArea = ref('all')
const waiterName = '服务员小王'
let refreshTimer = null

const areas = [
  { key: 'all', name: '全部' },
  { key: 'hall', name: '大厅' },
  { key: 'booth', name: '卡座' },
  { key: 'private', name: '包间' }
]

const filteredTables = computed(() => {
  if (activeArea.value === 'all') return tables.value
  return tables.value.filter(t => t.area === activeArea.value)
})

function getAreaCount(areaKey) {
  if (areaKey === 'all') return tables.value.length
  return tables.value.filter(t => t.area === areaKey).length
}

function getTableAmount(tableId) {
  return '0.00'
}

function handleTableClick(table) {
  router.push(`/waiter/order/${table.id}`)
}

function goToCashier() {
  router.push('/cashier')
}

function goToKDS() {
  router.push('/kds/kitchen')
}

function goToLogin() {
  router.push('/login')
}

async function loadTables() {
  try {
    const data = await tableApi.list()
    tables.value = data
  } catch (e) {
    console.error('加载桌台失败:', e)
  }
}

onMounted(() => {
  loadTables()
  refreshTimer = setInterval(loadTables, 10000)
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>

<style scoped>
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.waiter-name {
  font-size: 14px;
  opacity: 0.9;
}

.tabs {
  display: flex;
  background: white;
  padding: 8px 12px;
  gap: 8px;
  border-bottom: 1px solid #eee;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 10px;
  border-radius: 8px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.tab.active {
  background: #fff3e8;
  color: #ff6b35;
  font-weight: 600;
}

.tab-count {
  margin-left: 4px;
  font-size: 12px;
  opacity: 0.7;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

@media (max-width: 768px) {
  .table-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.table-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
  position: relative;
}

.table-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.table-card.status-idle {
  border-color: #52c41a;
}

.table-card.status-reserved {
  border-color: #faad14;
}

.table-card.status-ordered {
  border-color: #ff6b35;
}

.table-card.status-paid {
  border-color: #1890ff;
}

.table-card.status-cleaning {
  border-color: #13c2c2;
}

.table-card.status-dirty {
  border-color: #ff4d4f;
}

.table-number {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 8px;
}

.table-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.capacity {
  color: #999;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
}

.status-badge.idle {
  background: #f6ffed;
  color: #52c41a;
}

.status-badge.reserved {
  background: #fffbe6;
  color: #faad14;
}

.status-badge.ordered {
  background: #fff3e8;
  color: #ff6b35;
}

.status-badge.paid {
  background: #e6f7ff;
  color: #1890ff;
}

.status-badge.cleaning {
  background: #e6fffb;
  color: #13c2c2;
}

.status-badge.dirty {
  background: #fff1f0;
  color: #ff4d4f;
}

.table-amount {
  margin-top: 8px;
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

.bottom-nav {
  display: flex;
  background: white;
  border-top: 1px solid #eee;
  padding: 8px 0;
}

.nav-item {
  flex: 1;
  text-align: center;
  padding: 8px;
  cursor: pointer;
  color: #999;
  font-size: 12px;
}

.nav-item.active {
  color: #ff6b35;
}

.nav-icon {
  font-size: 22px;
  display: block;
  margin-bottom: 4px;
}
</style>
