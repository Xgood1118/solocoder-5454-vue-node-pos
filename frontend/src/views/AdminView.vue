<template>
  <div class="page-container admin-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <div class="page-title">管理后台</div>
      <div class="header-right">
        <span class="user-name">{{ authStore.user?.name || '管理员' }}</span>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </div>
    </div>

    <div class="admin-sidebar">
      <div 
        :class="['menu-item', { active: activeMenu === 'dashboard' }]"
        @click="activeMenu = 'dashboard'"
      >
        <span class="menu-icon">📊</span>
        <span>营业概览</span>
      </div>
      <div 
        :class="['menu-item', { active: activeMenu === 'stats' }]"
        @click="activeMenu = 'stats'"
      >
        <span class="menu-icon">📈</span>
        <span>日清报表</span>
      </div>
      <div 
        :class="['menu-item', { active: activeMenu === 'members' }]"
        @click="activeMenu = 'members'"
      >
        <span class="menu-icon">👥</span>
        <span>会员管理</span>
      </div>
    </div>

    <div class="admin-content">
      <div v-if="activeMenu === 'dashboard'" class="dashboard">
        <div class="stats-grid">
          <div class="stat-card revenue">
            <div class="stat-label">今日营收</div>
            <div class="stat-value">¥{{ statsData.totalRevenue?.toFixed(2) || '0.00' }}</div>
            <div class="stat-sub">订单数: {{ statsData.orderCount || 0 }}</div>
          </div>
          <div class="stat-card cash">
            <div class="stat-label">现金收入</div>
            <div class="stat-value">¥{{ statsData.cashRevenue?.toFixed(2) || '0.00' }}</div>
          </div>
          <div class="stat-card wechat">
            <div class="stat-label">微信收入</div>
            <div class="stat-value">¥{{ statsData.wechatRevenue?.toFixed(2) || '0.00' }}</div>
          </div>
          <div class="stat-card alipay">
            <div class="stat-label">支付宝收入</div>
            <div class="stat-value">¥{{ statsData.alipayRevenue?.toFixed(2) || '0.00' }}</div>
          </div>
          <div class="stat-card credit">
            <div class="stat-label">挂账应收</div>
            <div class="stat-value">¥{{ statsData.creditRevenue?.toFixed(2) || '0.00' }}</div>
            <div class="stat-sub">{{ statsData.creditBillCount || 0 }} 笔</div>
          </div>
          <div class="stat-card avg">
            <div class="stat-label">客单价</div>
            <div class="stat-value">¥{{ statsData.avgOrderPrice?.toFixed(2) || '0.00' }}</div>
            <div class="stat-sub">翻台: {{ statsData.totalTurnover || 0 }} 次</div>
          </div>
        </div>

        <div class="dashboard-grid">
          <div class="card top-dishes">
            <h3 class="card-title">菜品销量 TOP 10</h3>
            <div class="rank-list">
              <div 
                v-for="(item, index) in statsData.dishTop10?.slice(0, 5) || []" 
                :key="item.name"
                class="rank-item"
              >
                <span :class="['rank-num', `rank-${index + 1}`]">{{ index + 1 }}</span>
                <span class="rank-name">{{ item.name }}</span>
                <span class="rank-count">{{ item.count }} 份</span>
              </div>
            </div>
          </div>

          <div class="card top-drinks">
            <h3 class="card-title">酒水销量 TOP 10</h3>
            <div class="rank-list">
              <div 
                v-for="(item, index) in statsData.drinkTop10?.slice(0, 5) || []" 
                :key="item.name"
                class="rank-item"
              >
                <span :class="['rank-num', `rank-${index + 1}`]">{{ index + 1 }}</span>
                <span class="rank-name">{{ item.name }}</span>
                <span class="rank-count">{{ item.count }} 份</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeMenu === 'stats'" class="stats-detail">
        <div class="card">
          <h3 class="card-title">员工提成</h3>
          <p class="card-tip">提成计算基数：扣除挂账后的实收金额（提成比例 2%）</p>
          <div class="commission-list">
            <div 
              v-for="waiter in statsData.waiterSales || []" 
              :key="waiter.waiterId"
              class="commission-item"
            >
              <div class="waiter-info">
                <span class="waiter-name">{{ waiter.name }}</span>
                <span class="waiter-amount">实收: ¥{{ waiter.amount.toFixed(2) }}</span>
              </div>
              <div class="commission-amount">
                <span class="label">提成:</span>
                <span class="value">¥{{ waiter.commission.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card mt-16">
          <h3 class="card-title">厨师提成（按热菜销量）</h3>
          <div class="commission-list">
            <div 
              v-for="chef in statsData.chefSales || []" 
              :key="chef.chefId"
              class="commission-item"
            >
              <div class="waiter-info">
                <span class="waiter-name">{{ chef.name }}</span>
                <span class="waiter-amount">{{ chef.dishCount }} 份 / ¥{{ chef.amount.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card mt-16">
          <h3 class="card-title">桌台翻台率</h3>
          <div class="turnover-list">
            <div 
              v-for="table in statsData.tableTurnovers || []" 
              :key="table.tableId"
              class="turnover-item"
            >
              <span class="table-num">{{ table.tableNumber }}</span>
              <span class="table-area">{{ table.area }}</span>
              <span class="turnover-count">{{ table.count }} 次</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeMenu === 'members'" class="members-manage">
        <div class="card">
          <div class="member-header">
            <h3 class="card-title">会员列表</h3>
            <button class="btn btn-primary" @click="showAddModal = true">添加会员</button>
          </div>
          <div class="member-search">
            <input 
              type="text" 
              v-model="memberSearch"
              placeholder="搜索会员姓名或手机号"
              @input="loadMembers"
            />
          </div>
          <div class="member-table">
            <table>
              <thead>
                <tr>
                  <th>姓名</th>
                  <th>手机号</th>
                  <th>等级</th>
                  <th>余额</th>
                  <th>积分</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in membersList" :key="m.id">
                  <td>{{ m.name }}</td>
                  <td>{{ m.phone }}</td>
                  <td><span class="level-tag">{{ m.level }}</span></td>
                  <td>¥{{ m.balance.toFixed(2) }}</td>
                  <td>{{ m.points }}</td>
                  <td>
                    <button class="action-link" @click="rechargeMember(m)">充值</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-mask" v-if="showAddModal" @click.self="showAddModal = false">
      <div class="modal">
        <div class="modal-header">
          <h3>添加会员</h3>
          <button class="close-btn" @click="showAddModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>姓名</label>
            <input type="text" v-model="newMember.name" placeholder="请输入姓名" />
          </div>
          <div class="form-group">
            <label>手机号</label>
            <input type="text" v-model="newMember.phone" placeholder="请输入手机号" />
          </div>
          <div class="form-group">
            <label>等级</label>
            <select v-model="newMember.level">
              <option value="普通">普通</option>
              <option value="银卡">银卡</option>
              <option value="金卡">金卡</option>
              <option value="钻石">钻石</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showAddModal = false">取消</button>
          <button class="btn btn-primary" @click="addMember">确认添加</button>
        </div>
      </div>
    </div>

    <div class="modal-mask" v-if="showRechargeModal" @click.self="showRechargeModal = false">
      <div class="modal">
        <div class="modal-header">
          <h3>会员充值</h3>
          <button class="close-btn" @click="showRechargeModal = false">×</button>
        </div>
        <div class="modal-body">
          <p class="recharge-member">{{ rechargeTarget?.name }} - 当前余额: ¥{{ rechargeTarget?.balance?.toFixed(2) || '0.00' }}</p>
          <div class="form-group">
            <label>充值金额</label>
            <input type="number" v-model.number="rechargeAmount" placeholder="请输入充值金额" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showRechargeModal = false">取消</button>
          <button class="btn btn-primary" @click="doRecharge">确认充值</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { statsApi, memberApi } from '../api'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const activeMenu = ref('dashboard')
const statsData = ref({})
const membersList = ref([])
const memberSearch = ref('')

const showAddModal = ref(false)
const newMember = reactive({ name: '', phone: '', level: '普通' })

const showRechargeModal = ref(false)
const rechargeTarget = ref(null)
const rechargeAmount = ref(0)

function goBack() {
  router.push('/cashier')
}

function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout()
    router.push('/login')
  }
}

async function loadStats() {
  try {
    statsData.value = await statsApi.summary()
  } catch (e) {
    console.error('加载统计数据失败:', e)
  }
}

async function loadMembers() {
  try {
    const params = {}
    if (memberSearch.value) {
      params.phone = memberSearch.value
    }
    membersList.value = await memberApi.list(params)
  } catch (e) {
    console.error('加载会员列表失败:', e)
  }
}

async function addMember() {
  if (!newMember.name || !newMember.phone) {
    alert('请填写姓名和手机号')
    return
  }
  try {
    await memberApi.create(newMember)
    showAddModal.value = false
    newMember.name = ''
    newMember.phone = ''
    newMember.level = '普通'
    loadMembers()
    alert('添加成功')
  } catch (e) {
    alert(e.error || '添加失败')
  }
}

function rechargeMember(member) {
  rechargeTarget.value = member
  rechargeAmount.value = 0
  showRechargeModal.value = true
}

async function doRecharge() {
  if (!rechargeAmount.value || rechargeAmount.value <= 0) {
    alert('请输入正确的充值金额')
    return
  }
  try {
    await memberApi.recharge(rechargeTarget.value.id, rechargeAmount.value)
    showRechargeModal.value = false
    loadMembers()
    alert('充值成功')
  } catch (e) {
    alert(e.error || '充值失败')
  }
}

onMounted(() => {
  loadStats()
  loadMembers()
  setInterval(loadStats, 15000)
})
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.back-btn {
  background: transparent;
  color: white;
  font-size: 16px;
  padding: 4px 8px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 14px;
  opacity: 0.9;
}

.logout-btn {
  background: rgba(255,255,255,0.2);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
}

.admin-sidebar {
  width: 200px;
  background: white;
  border-right: 1px solid #eee;
  position: fixed;
  left: 0;
  top: 65px;
  bottom: 0;
  padding: 16px 0;
}

.menu-item {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 15px;
  color: #666;
  transition: all 0.2s;
}

.menu-item:hover {
  background: #f9f9f9;
}

.menu-item.active {
  background: #fff3e8;
  color: #ff6b35;
  font-weight: 600;
  border-right: 3px solid #ff6b35;
}

.menu-icon {
  font-size: 18px;
}

.admin-content {
  margin-left: 200px;
  padding: 20px;
  flex: 1;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-card.revenue .stat-value {
  color: #ff6b35;
}

.stat-card.credit .stat-value {
  color: #faad14;
}

.stat-sub {
  font-size: 12px;
  color: #999;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.card-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 16px;
}

.card-tip {
  font-size: 12px;
  color: #999;
  margin-top: -8px;
  margin-bottom: 12px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.rank-num {
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: bold;
  background: #f0f0f0;
  color: #999;
}

.rank-num.rank-1 {
  background: #ff6b35;
  color: white;
}

.rank-num.rank-2 {
  background: #faad14;
  color: white;
}

.rank-num.rank-3 {
  background: #52c41a;
  color: white;
}

.rank-name {
  flex: 1;
  font-size: 14px;
}

.rank-count {
  font-size: 14px;
  color: #ff6b35;
  font-weight: 600;
}

.commission-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.commission-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 8px;
}

.waiter-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.waiter-name {
  font-size: 15px;
  font-weight: 600;
}

.waiter-amount {
  font-size: 13px;
  color: #999;
}

.commission-amount {
  text-align: right;
}

.commission-amount .label {
  font-size: 12px;
  color: #999;
  margin-right: 8px;
}

.commission-amount .value {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b35;
}

.turnover-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.turnover-item {
  padding: 12px;
  background: #f9f9f9;
  border-radius: 8px;
  text-align: center;
}

.table-num {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.table-area {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
}

.turnover-count {
  display: block;
  font-size: 14px;
  color: #ff6b35;
  font-weight: 600;
}

.member-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.member-header .card-title {
  margin-bottom: 0;
}

.member-search {
  margin-bottom: 16px;
}

.member-search input {
  width: 100%;
  max-width: 300px;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.member-search input:focus {
  border-color: #ff6b35;
}

.member-table {
  overflow-x: auto;
}

.member-table table {
  width: 100%;
  border-collapse: collapse;
}

.member-table th,
.member-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}

.member-table th {
  background: #fafafa;
  font-weight: 600;
  color: #666;
}

.level-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  background: #fff3e8;
  color: #ff6b35;
}

.action-link {
  background: none;
  color: #1890ff;
  font-size: 13px;
  padding: 0;
  margin-right: 10px;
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
  border-radius: 12px;
  width: 400px;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-size: 18px;
}

.close-btn {
  background: none;
  font-size: 24px;
  color: #999;
  width: 30px;
  height: 30px;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #ff6b35;
}

.modal-footer {
  padding: 14px 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-footer .btn {
  padding: 10px 20px;
}

.recharge-member {
  padding: 12px;
  background: #fff8f0;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 14px;
}

.mt-16 {
  margin-top: 16px;
}
</style>
