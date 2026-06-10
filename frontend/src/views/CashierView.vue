<template>
  <div class="page-container cashier-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <div class="page-title">收银台</div>
      <div class="header-right">
        <span class="cashier-name">{{ cashierName }}</span>
      </div>
    </div>

    <div class="cashier-tabs">
      <div 
        :class="['cashier-tab', { active: activeTab === 'tables' }]"
        @click="activeTab = 'tables'"
      >
        桌台结账
      </div>
      <div 
        :class="['cashier-tab', { active: activeTab === 'pending' }]"
        @click="activeTab = 'pending'"
      >
        待确认订单
        <span v-if="pendingCount > 0" class="tab-badge">{{ pendingCount }}</span>
      </div>
      <div 
        :class="['cashier-tab', { active: activeTab === 'stats' }]"
        @click="activeTab = 'stats'"
      >
        日结对账
      </div>
    </div>

    <div class="page-content" v-if="activeTab === 'tables'">
      <div class="table-grid">
        <div 
          v-for="table in tables" 
          :key="table.id"
          :class="['table-card', `status-${table.status}`, { clickable: table.status === 'ordered' || table.status === 'served' }]"
          @click="handleTableClick(table)"
        >
          <div class="table-number">{{ table.tableNumber }}</div>
          <div class="table-info">
            <span class="capacity">{{ table.capacity }}人</span>
            <span :class="['status-badge', table.status]">{{ table.statusName }}</span>
          </div>
          <div class="table-actions">
            <button 
              v-if="table.status === 'ordered' || table.status === 'served'"
              class="action-btn bill-btn"
              @click.stop="goToBill(table)"
            >
              结账
            </button>
            <button 
              v-if="(table.status === 'cleaning') && canSeeCleanButton"
              class="action-btn clean-btn"
              @click.stop="confirmClean(table)"
            >
              清洁确认
            </button>
            <button 
              v-if="table.status === 'dirty' && canSeeCleanButton"
              class="action-btn cleaning-btn"
              @click.stop="markCleaning(table)"
            >
              开始清洁
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="page-content" v-if="activeTab === 'pending'">
      <div class="pending-list">
        <div 
          v-for="order in pendingOrders" 
          :key="order.id"
          class="pending-card"
        >
          <div class="pending-header">
            <span class="table-num">{{ order.tableNumber }} 号桌</span>
            <span class="order-time">{{ formatTime(order.createdAt) }}</span>
          </div>
          <div class="pending-items">
            <div v-for="item in order.items" :key="item.id" class="pending-item">
              <span>{{ item.name }}</span>
              <span>×{{ item.quantity }}</span>
            </div>
          </div>
          <div class="pending-footer">
            <span class="waiter">服务员: {{ order.waiterName }}</span>
            <div class="actions">
              <button class="btn btn-danger" @click="rejectOrder(order)">退回</button>
              <button class="btn btn-success" @click="confirmOrder(order)">确认下发</button>
            </div>
          </div>
        </div>

        <div class="empty-state" v-if="pendingOrders.length === 0">
          <p>暂无待确认订单</p>
        </div>
      </div>
    </div>

    <div class="page-content" v-if="activeTab === 'stats'">
      <div class="reconciliation-card">
        <h3 class="card-title">今日对账</h3>
        
        <div class="recon-section">
          <div class="recon-row header">
            <span>支付方式</span>
            <span>应收金额</span>
            <span>笔数</span>
          </div>
          <div class="recon-row">
            <span>现金</span>
            <span class="amount">¥{{ reconData.cash?.expected?.toFixed(2) || '0.00' }}</span>
            <span>-</span>
          </div>
          <div class="recon-row">
            <span>微信支付</span>
            <span class="amount">¥{{ reconData.wechat?.amount?.toFixed(2) || '0.00' }}</span>
            <span>{{ reconData.wechat?.count || 0 }} 笔</span>
          </div>
          <div class="recon-row">
            <span>支付宝</span>
            <span class="amount">¥{{ reconData.alipay?.amount?.toFixed(2) || '0.00' }}</span>
            <span>{{ reconData.alipay?.count || 0 }} 笔</span>
          </div>
          <div class="recon-row credit-row">
            <span>挂账（应收）</span>
            <span class="amount credit">¥{{ reconData.credit?.amount?.toFixed(2) || '0.00' }}</span>
            <span>{{ reconData.credit?.count || 0 }} 笔</span>
          </div>
          <div class="recon-row total">
            <span>合计实收</span>
            <span class="amount total-amount">¥{{ (reconData.totalActual || 0).toFixed(2) }}</span>
            <span>{{ (reconData.wechat?.count || 0) + (reconData.alipay?.count || 0) }} 笔</span>
          </div>
        </div>

        <div class="recon-tip">
          <p>💡 现金需与实收金额核对，微信/支付宝按笔数和金额双校验</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { tableApi, orderApi, statsApi } from '../api'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const tables = ref([])
const pendingOrders = ref([])
const activeTab = ref('tables')
const cashierName = '李收银'
const reconData = ref({})
let refreshTimer = null

const canSeeCleanButton = computed(() => authStore.canSeeCleanButton)

const pendingCount = computed(() => pendingOrders.value.length)

function goBack() {
  router.push('/waiter')
}

function formatTime(isoStr) {
  const d = new Date(isoStr)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function handleTableClick(table) {
  if (table.status === 'ordered' || table.status === 'served') {
    goToBill(table)
  }
}

function goToBill(table) {
  router.push(`/cashier/bill/${table.id}`)
}

async function confirmClean(table) {
  try {
    await tableApi.updateStatus(table.id, 'idle', authStore.role)
    loadTables()
  } catch (e) {
    alert(e.error || '操作失败')
  }
}

async function markCleaning(table) {
  try {
    await tableApi.updateStatus(table.id, 'cleaning', authStore.role)
    loadTables()
  } catch (e) {
    alert(e.error || '操作失败')
  }
}

async function loadTables() {
  try {
    tables.value = await tableApi.list()
  } catch (e) {
    console.error('加载桌台失败:', e)
  }
}

async function loadPendingOrders() {
  try {
    pendingOrders.value = await orderApi.list({ status: 'pending_confirm' })
  } catch (e) {
    console.error('加载待确认订单失败:', e)
  }
}

async function loadReconData() {
  try {
    reconData.value = await statsApi.reconciliation()
  } catch (e) {
    console.error('加载对账数据失败:', e)
  }
}

async function confirmOrder(order) {
  try {
    await orderApi.confirm(order.id)
    loadPendingOrders()
  } catch (e) {
    alert(e.error || '确认失败')
  }
}

async function rejectOrder(order) {
  if (!confirm('确定要退回此订单吗？')) return
  try {
    await orderApi.cancel(order.id, '前台退回')
    loadPendingOrders()
  } catch (e) {
    alert(e.error || '退回失败')
  }
}

function refreshData() {
  loadTables()
  loadPendingOrders()
  loadReconData()
}

onMounted(() => {
  refreshData()
  refreshTimer = setInterval(refreshData, 8000)
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>

<style scoped>
.back-btn {
  background: transparent;
  color: white;
  font-size: 16px;
  padding: 4px 8px;
}

.header-right {
  display: flex;
  align-items: center;
}

.cashier-name {
  font-size: 14px;
  opacity: 0.9;
}

.cashier-tabs {
  display: flex;
  background: white;
  border-bottom: 1px solid #eee;
}

.cashier-tab {
  flex: 1;
  text-align: center;
  padding: 14px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  position: relative;
}

.cashier-tab.active {
  color: #ff6b35;
  font-weight: 600;
}

.cashier-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: #ff6b35;
  border-radius: 2px;
}

.tab-badge {
  display: inline-block;
  background: #ff4d4f;
  color: white;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 10px;
  margin-left: 6px;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.table-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  border: 2px solid transparent;
}

.table-card.clickable {
  cursor: pointer;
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
  margin-bottom: 12px;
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

.table-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 8px;
  border-radius: 6px;
  font-size: 13px;
  color: white;
}

.bill-btn {
  background: #ff6b35;
}

.clean-btn {
  background: #52c41a;
}

.cleaning-btn {
  background: #13c2c2;
}

.pending-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pending-card {
  background: white;
  border-radius: 10px;
  padding: 16px;
  border-left: 4px solid #faad14;
}

.pending-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.table-num {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b35;
}

.order-time {
  font-size: 13px;
  color: #999;
}

.pending-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 12px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 6px;
}

.pending-item {
  font-size: 14px;
  display: flex;
  gap: 6px;
}

.pending-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.waiter {
  font-size: 13px;
  color: #666;
}

.actions {
  display: flex;
  gap: 8px;
}

.actions .btn {
  padding: 6px 14px;
  font-size: 13px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.reconciliation-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 600px;
  margin: 0 auto;
}

.card-title {
  font-size: 20px;
  margin-bottom: 20px;
  text-align: center;
}

.recon-section {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.recon-row {
  display: flex;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
}

.recon-row:last-child {
  border-bottom: none;
}

.recon-row.header {
  background: #fafafa;
  font-weight: 600;
  font-size: 14px;
  color: #666;
}

.recon-row span:first-child {
  flex: 2;
}

.recon-row span:nth-child(2) {
  flex: 2;
  text-align: right;
}

.recon-row span:nth-child(3) {
  flex: 1;
  text-align: right;
}

.amount {
  font-weight: 600;
}

.credit {
  color: #faad14;
}

.credit-row {
  background: #fffbe6;
}

.recon-row.total {
  background: #fff8f0;
  font-weight: 600;
}

.total-amount {
  color: #ff6b35;
  font-size: 18px;
}

.recon-tip {
  margin-top: 16px;
  padding: 12px;
  background: #f0f9ff;
  border-radius: 6px;
  font-size: 13px;
  color: #1890ff;
}

.recon-tip p {
  margin: 0;
}
</style>
