<template>
  <div class="page-container bill-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <div class="page-title">{{ table?.tableNumber }} 号桌 - 结账</div>
      <div></div>
    </div>

    <div class="bill-body">
      <div class="bill-left">
        <div class="card order-list-card">
          <div class="card-title">消费明细</div>
          <div class="order-items">
            <div 
              v-for="item in allItems" 
              :key="item.id"
              class="order-item"
            >
              <div class="item-info">
                <span class="item-name">{{ item.name }}</span>
                <span class="item-remarks" v-if="item.remarks && item.remarks.length > 0">
                  {{ item.remarks.join('、') }}
                </span>
              </div>
              <div class="item-price-qty">
                <span>¥{{ item.unitPrice }}</span>
                <span>×{{ item.quantity }}</span>
                <span class="subtotal">¥{{ (item.unitPrice * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <div class="order-total">
            <span>消费合计</span>
            <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
        </div>

        <div class="card member-card" v-if="!selectedMember">
          <div class="card-title">会员信息</div>
          <div class="member-search">
            <input 
              type="text" 
              v-model="memberSearch"
              placeholder="输入手机号或姓名搜索会员"
              @input="searchMembers"
            />
          </div>
          <div class="member-results" v-if="searchResults.length > 0">
            <div 
              v-for="m in searchResults" 
              :key="m.id"
              class="member-item"
              @click="selectMember(m)"
            >
              <div class="member-name">{{ m.name }} <span class="member-level">{{ m.level }}</span></div>
              <div class="member-info">
                <span>{{ m.phone }}</span>
                <span>余额: ¥{{ m.balance.toFixed(2) }}</span>
                <span>积分: {{ m.points }}</span>
              </div>
            </div>
          </div>
          <div class="no-member" v-else-if="memberSearch && searchResults.length === 0">
            未找到匹配的会员
          </div>
        </div>

        <div class="card member-info-card" v-else>
          <div class="card-title flex justify-between items-center">
            <span>会员信息</span>
            <button class="btn btn-secondary text-sm" @click="clearMember">更换</button>
          </div>
          <div class="member-detail">
            <div class="member-name-lg">{{ selectedMember.name }} <span class="member-level">{{ selectedMember.level }}</span></div>
            <div class="member-stats">
              <div class="stat-item">
                <div class="stat-value">¥{{ selectedMember.balance.toFixed(2) }}</div>
                <div class="stat-label">余额</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ selectedMember.points }}</div>
                <div class="stat-label">积分</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">9折</div>
                <div class="stat-label">会员日</div>
              </div>
            </div>
          </div>

          <div class="discount-section">
            <div class="discount-row" v-if="isTuesday">
              <span>周二会员日 9折优惠</span>
              <span class="discount-amount">-¥{{ memberDiscount.toFixed(2) }}</span>
            </div>
          </div>

          <div class="points-section">
            <div class="points-header">
              <span>使用积分抵扣</span>
              <span class="points-note">100积分 = 1元</span>
            </div>
            <div class="points-control">
              <label class="switch-label">
                <input 
                  type="checkbox" 
                  v-model="usePoints" 
                  :disabled="useBalance"
                  @change="handlePointsChange"
                />
                <span class="switch-text">{{ usePoints ? '已启用' : '未启用' }}</span>
              </label>
              <div class="points-slider" v-if="usePoints">
                <span>{{ pointsToUse }} 积分</span>
                <input 
                  type="range" 
                  v-model.number="pointsToUse" 
                  :min="100" 
                  :max="maxPoints"
                  step="100"
                />
                <span>抵 ¥{{ pointsDeduction.toFixed(2) }}</span>
              </div>
            </div>
            <div class="points-tip" v-if="useBalance && usePoints">
              （已选择余额支付，积分抵扣不可用）
            </div>
          </div>

          <div class="balance-section">
            <div class="balance-header">
              <span>使用会员余额支付</span>
            </div>
            <label class="switch-label">
              <input 
                type="checkbox" 
                v-model="useBalance" 
                :disabled="usePoints"
                @change="handleBalanceChange"
              />
              <span class="switch-text">{{ useBalance ? '已启用' : '未启用' }}</span>
            </label>
            <div class="balance-tip" v-if="usePoints && useBalance">
              （已选择积分抵扣，余额支付不可用）
            </div>
          </div>
        </div>
      </div>

      <div class="bill-right">
        <div class="card payment-card">
          <div class="card-title">支付方式</div>
          <div class="payment-methods">
            <div 
              :class="['payment-method', { active: paymentMethod === 'cash' }]"
              @click="paymentMethod = 'cash'"
            >
              <span class="pm-icon">💵</span>
              <span class="pm-name">现金</span>
            </div>
            <div 
              :class="['payment-method', { active: paymentMethod === 'wechat' }]"
              @click="paymentMethod = 'wechat'"
            >
              <span class="pm-icon">💚</span>
              <span class="pm-name">微信</span>
            </div>
            <div 
              :class="['payment-method', { active: paymentMethod === 'alipay' }]"
              @click="paymentMethod = 'alipay'"
            >
              <span class="pm-icon">💙</span>
              <span class="pm-name">支付宝</span>
            </div>
            <div 
              :class="['payment-method', { active: paymentMethod === 'member_balance' }]"
              @click="selectBalancePayment"
              v-if="selectedMember"
            >
              <span class="pm-icon">💳</span>
              <span class="pm-name">会员余额</span>
            </div>
            <div 
              :class="['payment-method', { active: paymentMethod === 'credit' }]"
              @click="paymentMethod = 'credit'"
            >
              <span class="pm-icon">📝</span>
              <span class="pm-name">挂账</span>
            </div>
          </div>

          <div class="credit-tip" v-if="paymentMethod === 'credit'">
            ⚠️ 挂账订单桌台状态显示已结账，但款项计入应收
          </div>
        </div>

        <div class="card summary-card">
          <div class="card-title">结算合计</div>
          <div class="summary-rows">
            <div class="summary-row">
              <span>消费金额</span>
              <span>¥{{ totalAmount.toFixed(2) }}</span>
            </div>
            <div class="summary-row discount" v-if="memberDiscount > 0">
              <span>会员折扣</span>
              <span>-¥{{ memberDiscount.toFixed(2) }}</span>
            </div>
            <div class="summary-row discount" v-if="pointsDeduction > 0">
              <span>积分抵扣 ({{ pointsToUse }}分)</span>
              <span>-¥{{ pointsDeduction.toFixed(2) }}</span>
            </div>
            <div class="summary-row discount" v-if="balanceUsed > 0">
              <span>余额支付</span>
              <span>-¥{{ balanceUsed.toFixed(2) }}</span>
            </div>
            <div class="summary-row total">
              <span>实收金额</span>
              <span class="final-amount">¥{{ actualPaid.toFixed(2) }}</span>
            </div>
          </div>

          <button 
            class="btn btn-primary confirm-btn" 
            @click="confirmPayment"
            :disabled="submitting"
          >
            {{ submitting ? '处理中...' : '确认结账' }}
          </button>
        </div>
      </div>
    </div>

    <div class="modal-mask" v-if="showSuccess">
      <div class="modal success-modal">
        <div class="success-icon">✓</div>
        <h3>结账成功</h3>
        <p class="success-amount">¥{{ actualPaid.toFixed(2) }}</p>
        <p v-if="pointsEarned > 0">本次获得积分: {{ pointsEarned }}</p>
        <button class="btn btn-primary" @click="goBack">返回收银台</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tableApi, memberApi, billApi } from '../api'

const route = useRoute()
const router = useRouter()

const table = ref(null)
const orders = ref([])
const selectedMember = ref(null)
const memberSearch = ref('')
const searchResults = ref([])
const paymentMethod = ref('cash')
const usePoints = ref(false)
const pointsToUse = ref(0)
const useBalance = ref(false)
const showSuccess = ref(false)
const submitting = ref(false)
const pointsEarned = ref(0)

const isTuesday = computed(() => new Date().getDay() === 2)

const allItems = computed(() => {
  const items = []
  orders.value.forEach(order => {
    order.items.forEach(item => {
      if (item.status !== 'cancelled') {
        items.push(item)
      }
    })
  })
  return items
})

const totalAmount = computed(() => {
  return allItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
})

const afterDiscount = computed(() => {
  return Math.max(0, Math.round((totalAmount.value - memberDiscount.value) * 100) / 100)
})

const memberDiscount = computed(() => {
  if (!selectedMember.value || !isTuesday.value) return 0
  return Math.round(totalAmount.value * 0.1 * 100) / 100
})

const maxPoints = computed(() => {
  if (!selectedMember.value) return 0
  return Math.floor(selectedMember.value.points / 100) * 100
})

const pointsDeduction = computed(() => {
  if (!usePoints.value || !selectedMember.value) return 0
  return Math.floor(pointsToUse.value / 100)
})

const balanceUsed = computed(() => {
  if (!useBalance.value || !selectedMember.value || paymentMethod.value !== 'member_balance') {
    return 0
  }
  const remaining = afterDiscount.value - pointsDeduction.value
  return Math.min(selectedMember.value.balance, remaining)
})

const actualPaid = computed(() => {
  let paid = afterDiscount.value - pointsDeduction.value
  if (paymentMethod.value === 'member_balance' && useBalance.value) {
    paid = Math.max(0, paid - balanceUsed.value)
  }
  return Math.round(paid * 100) / 100
})

function goBack() {
  router.push('/cashier')
}

async function loadTableAndOrders() {
  try {
    table.value = await tableApi.get(route.params.tableId)
    orders.value = await tableApi.getOrders(route.params.tableId)
  } catch (e) {
    console.error('加载数据失败:', e)
  }
}

async function searchMembers() {
  if (!memberSearch.value) {
    searchResults.value = []
    return
  }
  try {
    searchResults.value = await memberApi.list({ phone: memberSearch.value })
  } catch (e) {
    console.error('搜索会员失败:', e)
  }
}

function selectMember(member) {
  selectedMember.value = member
  memberSearch.value = ''
  searchResults.value = []
  usePoints.value = false
  useBalance.value = false
  pointsToUse.value = 0
}

function clearMember() {
  selectedMember.value = null
  usePoints.value = false
  useBalance.value = false
  pointsToUse.value = 0
  paymentMethod.value = 'cash'
}

function handlePointsChange() {
  if (usePoints.value) {
    useBalance.value = false
    pointsToUse.value = Math.min(maxPoints.value, Math.floor(afterDiscount.value) * 100)
  }
}

function handleBalanceChange() {
  if (useBalance.value) {
    usePoints.value = false
    paymentMethod.value = 'member_balance'
  }
}

function selectBalancePayment() {
  paymentMethod.value = 'member_balance'
  if (selectedMember.value) {
    useBalance.value = true
    usePoints.value = false
  }
}

watch([usePoints, useBalance], ([points, balance]) => {
  if (points && balance) {
    useBalance.value = false
  }
})

async function confirmPayment() {
  if (submitting.value) return
  
  if (orders.value.length === 0) {
    alert('没有可结账的订单')
    return
  }

  if (paymentMethod.value === 'credit') {
    if (!confirm('确认挂账？此订单将计入应收款。')) {
      return
    }
  }

  submitting.value = true

  try {
    const result = await billApi.create({
      tableId: route.params.tableId,
      orderIds: orders.value.map(o => o.id),
      memberId: selectedMember.value?.id || null,
      paymentMethod: paymentMethod.value,
      usePoints: usePoints.value,
      pointsUsed: pointsToUse.value,
      useBalance: useBalance.value,
      isCredit: paymentMethod.value === 'credit',
      cashierId: 'cashier',
      cashierName: '李收银'
    })

    pointsEarned.value = result.pointsEarned || 0
    showSuccess.value = true
  } catch (e) {
    alert(e.error || '结账失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadTableAndOrders()
})
</script>

<style scoped>
.bill-page {
  height: 100vh;
}

.back-btn {
  background: transparent;
  color: white;
  font-size: 16px;
  padding: 4px 8px;
}

.bill-body {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.bill-left {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.bill-right {
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 14px;
}

.order-items {
  max-height: 300px;
  overflow-y: auto;
}

.order-item {
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
  display: flex;
  justify-content: space-between;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 15px;
}

.item-remarks {
  font-size: 12px;
  color: #999;
  margin-left: 6px;
}

.item-price-qty {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 14px;
}

.subtotal {
  font-weight: 600;
  color: #ff6b35;
  min-width: 70px;
  text-align: right;
}

.order-total {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 2px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
}

.total-amount {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.member-search input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.member-search input:focus {
  border-color: #ff6b35;
}

.member-results {
  margin-top: 10px;
  max-height: 200px;
  overflow-y: auto;
}

.member-item {
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.member-item:hover {
  background: #fff8f0;
}

.member-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 4px;
}

.member-level {
  font-size: 11px;
  padding: 1px 6px;
  background: #fff3e8;
  color: #ff6b35;
  border-radius: 3px;
  margin-left: 6px;
}

.member-info {
  font-size: 12px;
  color: #999;
  display: flex;
  gap: 12px;
}

.no-member {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 14px;
}

.member-detail {
  padding: 10px 0;
}

.member-name-lg {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 14px;
}

.member-stats {
  display: flex;
  gap: 12px;
}

.stat-item {
  flex: 1;
  text-align: center;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

.discount-section {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #eee;
}

.discount-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #52c41a;
}

.discount-amount {
  font-weight: 600;
}

.points-section, .balance-section {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #eee;
}

.points-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.points-note {
  font-size: 12px;
  color: #999;
}

.points-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.switch-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.switch-text {
  color: #666;
}

.switch-label input:checked + .switch-text {
  color: #ff6b35;
  font-weight: 500;
}

.points-slider {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.points-slider input[type="range"] {
  flex: 1;
  accent-color: #ff6b35;
}

.points-tip, .balance-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #faad14;
}

.balance-header {
  margin-bottom: 10px;
  font-size: 14px;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.payment-method {
  text-align: center;
  padding: 14px 8px;
  border: 2px solid #eee;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.payment-method:hover {
  border-color: #ffd4bf;
}

.payment-method.active {
  border-color: #ff6b35;
  background: #fff8f0;
}

.pm-icon {
  font-size: 24px;
  display: block;
  margin-bottom: 6px;
}

.pm-name {
  font-size: 13px;
}

.credit-tip {
  margin-top: 12px;
  padding: 10px;
  background: #fffbe6;
  border-radius: 6px;
  font-size: 12px;
  color: #d48806;
}

.summary-rows {
  margin-bottom: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
}

.summary-row.discount {
  color: #52c41a;
}

.summary-row.total {
  margin-top: 10px;
  padding-top: 14px;
  border-top: 2px solid #eee;
  font-size: 16px;
  font-weight: 600;
}

.final-amount {
  font-size: 26px;
  color: #ff6b35;
}

.confirm-btn {
  width: 100%;
  padding: 16px;
  font-size: 18px;
}

.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  width: 320px;
}

.success-icon {
  width: 60px;
  height: 60px;
  line-height: 60px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: #52c41a;
  color: white;
  font-size: 32px;
  font-weight: bold;
}

.success-modal h3 {
  font-size: 22px;
  margin-bottom: 12px;
}

.success-amount {
  font-size: 32px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 12px;
}

.success-modal p {
  color: #666;
  margin-bottom: 20px;
}

.success-modal .btn {
  width: 100%;
  padding: 12px;
  font-size: 16px;
}
</style>
