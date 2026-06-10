<template>
  <div class="kds-page bar-page">
    <div class="kds-header">
      <h1 class="kds-title">🍺 吧台酒水</h1>
      <div class="kds-stats">
        <span class="stat-item">待制作: <strong>{{ pendingCount }}</strong></span>
        <span class="stat-item">制作中: <strong>{{ makingCount }}</strong></span>
        <span class="stat-item">已出: <strong>{{ doneCount }}</strong></span>
      </div>
      <div class="kds-time">{{ currentTime }}</div>
    </div>

    <div class="kds-body">
      <div class="kds-column pending">
        <div class="column-header">
          <h2>待制作</h2>
          <span class="badge">{{ pendingCount }}</span>
        </div>
        <div class="order-cards">
          <div 
            v-for="order in pendingOrders" 
            :key="order.id" 
            class="order-card pending-card"
          >
            <div class="order-card-header">
              <span class="table-num">{{ order.tableNumber }}</span>
              <span class="order-time">{{ formatTime(order.createdAt) }}</span>
            </div>
            <div class="order-items">
              <div 
                v-for="item in getBarItems(order)" 
                :key="item.id"
                class="order-item"
              >
                <div class="item-main">
                  <span class="item-name">{{ item.name }}</span>
                  <span class="item-qty">×{{ item.quantity }}</span>
                </div>
              </div>
            </div>
            <button class="action-btn start-btn" @click="startOrderItems(order)">
              开始制作
            </button>
          </div>
        </div>
      </div>

      <div class="kds-column making">
        <div class="column-header">
          <h2>制作中</h2>
          <span class="badge making">{{ makingCount }}</span>
        </div>
        <div class="order-cards">
          <div 
            v-for="order in makingOrders" 
            :key="order.id" 
            class="order-card making-card"
          >
            <div class="order-card-header">
              <span class="table-num">{{ order.tableNumber }}</span>
              <span class="order-time">{{ formatTime(order.createdAt) }}</span>
            </div>
            <div class="order-items">
              <div 
                v-for="item in getBarItems(order)" 
                :key="item.id"
                :class="['order-item', { 'item-done': item.status === 'done' }]"
              >
                <div class="item-main">
                  <span class="item-name">{{ item.name }}</span>
                  <span class="item-qty">×{{ item.quantity }}</span>
                </div>
              </div>
            </div>
            <button class="action-btn done-btn" @click="doneOrderItems(order)">
              出品完成
            </button>
          </div>
        </div>
      </div>

      <div class="kds-column done">
        <div class="column-header">
          <h2>已出品</h2>
          <span class="badge done">{{ doneCount }}</span>
        </div>
        <div class="order-cards">
          <div 
            v-for="order in doneOrders" 
            :key="order.id" 
            class="order-card done-card"
          >
            <div class="order-card-header">
              <span class="table-num">{{ order.tableNumber }}</span>
              <span class="order-time">{{ formatTime(order.createdAt) }}</span>
            </div>
            <div class="order-items">
              <div 
                v-for="item in getBarItems(order)" 
                :key="item.id"
                class="order-item item-done"
              >
                <span class="item-name">{{ item.name }}</span>
                <span class="item-qty">×{{ item.quantity }}</span>
              </div>
            </div>
            <button class="action-btn serve-btn" @click="serveOrderItems(order)">
              已上菜
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="kds-footer">
      <button class="nav-btn" @click="goToKitchen">热菜区</button>
      <button class="nav-btn" @click="goToSoup">煲汤区</button>
      <button class="nav-btn" @click="goToNoodle">面点区</button>
      <button class="nav-btn active">吧台</button>
      <button class="nav-btn back-btn" @click="goBack">返回</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { kdsApi } from '../api'

const router = useRouter()
const orders = ref([])
const currentTime = ref('')
let refreshTimer = null
let timeTimer = null

const pendingOrders = computed(() => 
  orders.value.filter(o => o.items.some(i => i.status === 'pending_make'))
)
const makingOrders = computed(() => 
  orders.value.filter(o => o.items.some(i => i.status === 'making'))
)
const doneOrders = computed(() => 
  orders.value.filter(o => o.items.some(i => i.status === 'done'))
)

const pendingCount = computed(() => 
  orders.value.reduce((sum, o) => 
    sum + o.items.filter(i => i.status === 'pending_make').length, 0
  )
)
const makingCount = computed(() => 
  orders.value.reduce((sum, o) => 
    sum + o.items.filter(i => i.status === 'making').length, 0
  )
)
const doneCount = computed(() => 
  orders.value.reduce((sum, o) => 
    sum + o.items.filter(i => i.status === 'done').length, 0
  )
)

function getBarItems(order) {
  return order.items.filter(i => i.kitchenStation === 'bar')
}

function formatTime(isoStr) {
  const d = new Date(isoStr)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

async function loadOrders() {
  try {
    orders.value = await kdsApi.bar()
  } catch (e) {
    console.error('加载订单失败:', e)
  }
}

async function startOrderItems(order) {
  const items = getBarItems(order).filter(i => i.status === 'pending_make')
  for (const item of items) {
    try {
      await kdsApi.startItem(item.id)
    } catch (e) {
      console.error('开始制作失败:', e)
    }
  }
  loadOrders()
}

async function doneOrderItems(order) {
  const items = getBarItems(order).filter(i => i.status === 'making')
  for (const item of items) {
    try {
      await kdsApi.doneItem(item.id)
    } catch (e) {
      console.error('出品失败:', e)
    }
  }
  loadOrders()
}

async function serveOrderItems(order) {
  const items = getBarItems(order).filter(i => i.status === 'done')
  for (const item of items) {
    try {
      await kdsApi.serveItem(item.id)
    } catch (e) {
      console.error('上菜失败:', e)
    }
  }
  loadOrders()
}

function goToKitchen() {
  router.push('/kds/kitchen')
}
function goToSoup() {
  router.push('/kds/soup')
}
function goToNoodle() {
  router.push('/kds/noodle')
}
function goBack() {
  router.push('/waiter')
}

onMounted(() => {
  updateTime()
  loadOrders()
  refreshTimer = setInterval(loadOrders, 5000)
  timeTimer = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
  if (timeTimer) clearInterval(timeTimer)
})
</script>

<style scoped>
.kds-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0d1b2a;
  color: #fff;
}

.bar-page .kds-header {
  background: #1b263b;
}

.bar-page .kds-column {
  background: #1b263b;
}

.bar-page .order-card {
  background: #0d1b2a;
}

.bar-page .table-num {
  color: #4cc9f0;
}

.kds-header {
  background: #16213e;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kds-title {
  font-size: 28px;
}

.kds-stats {
  display: flex;
  gap: 24px;
  font-size: 18px;
}

.stat-item strong {
  color: #4cc9f0;
  font-size: 24px;
  margin-left: 4px;
}

.kds-time {
  font-size: 18px;
  font-family: monospace;
  color: #aaa;
}

.kds-body {
  flex: 1;
  display: flex;
  padding: 16px;
  gap: 16px;
  overflow: hidden;
}

.kds-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #0f3460;
  border-radius: 12px;
  overflow: hidden;
}

.column-header {
  padding: 14px 16px;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.column-header h2 {
  font-size: 20px;
}

.badge {
  background: #7209b7;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
}

.badge.making {
  background: #4cc9f0;
  color: #000;
}

.badge.done {
  background: #52c41a;
}

.order-cards {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-card {
  background: #16213e;
  border-radius: 10px;
  padding: 14px;
  border-left: 4px solid #7209b7;
}

.making-card {
  border-left-color: #4cc9f0;
}

.done-card {
  border-left-color: #52c41a;
  opacity: 0.8;
}

.order-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.table-num {
  font-size: 22px;
  font-weight: bold;
  color: #f7931e;
}

.order-time {
  font-size: 13px;
  color: #888;
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-item {
  padding: 8px;
  background: rgba(255,255,255,0.05);
  border-radius: 6px;
}

.item-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: 500;
}

.item-qty {
  color: #4cc9f0;
  font-weight: bold;
}

.item-done {
  opacity: 0.6;
  text-decoration: line-through;
}

.action-btn {
  width: 100%;
  margin-top: 12px;
  padding: 10px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  color: white;
}

.start-btn {
  background: #7209b7;
}

.done-btn {
  background: #4cc9f0;
  color: #000;
}

.serve-btn {
  background: #52c41a;
}

.kds-footer {
  background: #1b263b;
  padding: 12px 24px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

.nav-btn {
  padding: 10px 24px;
  border-radius: 8px;
  background: #0d1b2a;
  color: white;
  font-size: 15px;
}

.nav-btn.active {
  background: #4cc9f0;
  color: #000;
}

.back-btn {
  background: #555;
  margin-left: 20px;
}
</style>
