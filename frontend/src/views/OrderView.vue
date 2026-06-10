<template>
  <div class="page-container order-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <div class="page-title">{{ table?.tableNumber }} 号桌</div>
      <div class="header-right">
        <span :class="['status-tag', table?.status]">{{ table?.statusName }}</span>
      </div>
    </div>

    <div class="order-body">
      <div class="menu-sidebar">
        <div 
          v-for="cat in categories" 
          :key="cat.key"
          :class="['menu-cat', { active: activeCategory === cat.key }]"
          @click="activeCategory = cat.key"
        >
          {{ cat.name }}
        </div>
      </div>

      <div class="menu-list">
        <div 
          v-for="item in filteredMenu" 
          :key="item.id"
          class="menu-item"
          @click="selectItem(item)"
        >
          <div class="item-name">{{ item.name }}</div>
          <div class="item-price">
            <span class="price">¥{{ item.price }}</span>
            <span v-if="item.memberPrice" class="member-price">会员¥{{ item.memberPrice }}</span>
          </div>
          <div class="item-tags">
            <span v-if="item.specialPrice" class="tag tag-warning">特价</span>
            <span v-if="item.comboPrice" class="tag tag-success">套餐</span>
          </div>
        </div>
      </div>

      <div class="order-cart">
        <div class="cart-header">
          <span class="cart-title">当前订单</span>
          <span class="cart-count">{{ totalCount }} 件</span>
        </div>

        <div class="cart-items" v-if="cartItems.length > 0">
          <div v-for="item in cartItems" :key="item.id" class="cart-item">
            <div class="cart-item-info">
              <div class="cart-item-name">{{ item.name }}</div>
              <div class="cart-item-remarks" v-if="item.remarks.length > 0">
                <span v-for="r in item.remarks" :key="r" class="remark-tag">{{ r }}</span>
              </div>
              <div class="cart-item-price">
                ¥{{ item.unitPrice }} × {{ item.quantity }}
                <span class="price-type">{{ getPriceTypeName(item.priceType) }}</span>
              </div>
            </div>
            <div class="cart-item-actions">
              <button class="qty-btn minus" @click.stop="decreaseQty(item)">-</button>
              <span class="qty">{{ item.quantity }}</span>
              <button class="qty-btn plus" @click.stop="increaseQty(item)">+</button>
            </div>
          </div>
        </div>

        <div class="cart-empty" v-else>
          <p>还没有选择菜品</p>
          <p class="text-sm text-gray">点击左侧菜品添加</p>
        </div>

        <div class="cart-footer">
          <div class="cart-total">
            <span>合计：</span>
            <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
          <button 
            class="btn btn-primary submit-btn" 
            :disabled="cartItems.length === 0"
            @click="submitOrder"
          >
            下单
          </button>
        </div>
      </div>
    </div>

    <div class="modal-mask" v-if="showItemModal" @click.self="closeItemModal">
      <div class="modal item-modal">
        <div class="modal-header">
          <h3>{{ selectedItem?.name }}</h3>
          <button class="close-btn" @click="closeItemModal">×</button>
        </div>
        <div class="modal-body">
          <div class="price-section">
            <div class="section-title">价格选择</div>
            <div class="price-options">
              <div 
                :class="['price-option', { active: selectedPriceType === 'normal' }]"
                @click="selectedPriceType = 'normal'"
              >
                <div class="price-label">原价</div>
                <div class="price-value">¥{{ selectedItem?.price }}</div>
              </div>
              <div 
                v-if="selectedItem?.memberPrice"
                :class="['price-option', { active: selectedPriceType === 'member' }]"
                @click="selectedPriceType = 'member'"
              >
                <div class="price-label">会员价</div>
                <div class="price-value">¥{{ selectedItem?.memberPrice }}</div>
              </div>
              <div 
                v-if="selectedItem?.specialPrice"
                :class="['price-option', { active: selectedPriceType === 'special' }]"
                @click="selectedPriceType = 'special'"
              >
                <div class="price-label">特价</div>
                <div class="price-value">¥{{ selectedItem?.specialPrice }}</div>
              </div>
              <div 
                v-if="selectedItem?.comboPrice"
                :class="['price-option', { active: selectedPriceType === 'combo' }]"
                @click="selectedPriceType = 'combo'"
              >
                <div class="price-label">套餐价</div>
                <div class="price-value">¥{{ selectedItem?.comboPrice }}</div>
              </div>
            </div>
          </div>

          <div class="remark-section">
            <div class="section-title">备注（可多选）</div>
            <div class="remark-tags">
              <span 
                v-for="tag in selectedItem?.remarkTags || []" 
                :key="tag"
                :class="['remark-tag-btn', { active: selectedRemarks.includes(tag) }]"
                @click="toggleRemark(tag)"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="qty-section">
            <div class="section-title">数量</div>
            <div class="qty-selector">
              <button class="qty-btn minus" @click="modalQty > 1 && modalQty--">-</button>
              <span class="qty-num">{{ modalQty }}</span>
              <button class="qty-btn plus" @click="modalQty++">+</button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeItemModal">取消</button>
          <button class="btn btn-primary" @click="confirmAddItem">加入订单</button>
        </div>
      </div>
    </div>

    <div class="modal-mask" v-if="showFrequentWarning" @click.self="closeFrequentWarning">
      <div class="modal warning-modal">
        <div class="modal-header warning-header">
          <h3>⚠️ 加单提示</h3>
        </div>
        <div class="modal-body">
          <p>该桌 5 分钟内已加单 <strong>{{ recentOrderCount }}</strong> 单</p>
          <p>累计金额 <strong class="text-orange">¥{{ recentTotalAmount.toFixed(2) }}</strong></p>
          <p class="warning-tip">请口头与客人确认是否合桌，避免误点</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeFrequentWarning">再检查一下</button>
          <button class="btn btn-primary" @click="confirmAndSubmit">确认下单</button>
        </div>
      </div>
    </div>

    <div class="toast" v-if="showToast">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tableApi, menuApi, orderApi } from '../api'

const route = useRoute()
const router = useRouter()

const table = ref(null)
const categories = ref([])
const menuItems = ref([])
const activeCategory = ref('cold')
const cartItems = ref([])
const existingOrders = ref([])

const showItemModal = ref(false)
const selectedItem = ref(null)
const selectedPriceType = ref('normal')
const selectedRemarks = ref([])
const modalQty = ref(1)

const showFrequentWarning = ref(false)
const recentOrderCount = ref(0)
const recentTotalAmount = ref(0)

const showToast = ref(false)
const toastMessage = ref('')

const filteredMenu = computed(() => {
  return menuItems.value.filter(m => m.category === activeCategory.value)
})

const totalCount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
})

const totalAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
})

function getPriceTypeName(type) {
  const map = {
    normal: '原价',
    member: '会员价',
    special: '特价',
    combo: '套餐价'
  }
  return map[type] || ''
}

function goBack() {
  router.push('/waiter')
}

async function loadTable() {
  try {
    const data = await tableApi.get(route.params.tableId)
    table.value = data
  } catch (e) {
    console.error('加载桌台失败:', e)
  }
}

async function loadCategories() {
  try {
    categories.value = await menuApi.categories()
  } catch (e) {
    console.error('加载分类失败:', e)
  }
}

async function loadMenu() {
  try {
    menuItems.value = await menuApi.list()
  } catch (e) {
    console.error('加载菜单失败:', e)
  }
}

async function loadExistingOrders() {
  try {
    const orders = await tableApi.getOrders(route.params.tableId)
    existingOrders.value = orders
  } catch (e) {
    console.error('加载订单失败:', e)
  }
}

function selectItem(item) {
  selectedItem.value = item
  selectedPriceType.value = 'normal'
  selectedRemarks.value = []
  modalQty.value = 1
  showItemModal.value = true
}

function closeItemModal() {
  showItemModal.value = false
  selectedItem.value = null
}

function toggleRemark(tag) {
  const idx = selectedRemarks.value.indexOf(tag)
  if (idx > -1) {
    selectedRemarks.value.splice(idx, 1)
  } else {
    selectedRemarks.value.push(tag)
  }
}

function getUnitPrice(item, priceType) {
  switch (priceType) {
    case 'member': return item.memberPrice || item.price
    case 'special': return item.specialPrice || item.price
    case 'combo': return item.comboPrice || item.price
    default: return item.price
  }
}

function confirmAddItem() {
  const item = selectedItem.value
  const unitPrice = getUnitPrice(item, selectedPriceType.value)
  
  const existingIdx = cartItems.value.findIndex(
    i => i.menuItemId === item.id && 
         i.priceType === selectedPriceType.value &&
         JSON.stringify(i.remarks) === JSON.stringify(selectedRemarks.value)
  )

  if (existingIdx > -1) {
    cartItems.value[existingIdx].quantity += modalQty.value
  } else {
    cartItems.value.push({
      id: `${item.id}-${Date.now()}`,
      menuItemId: item.id,
      name: item.name,
      unitPrice,
      priceType: selectedPriceType.value,
      quantity: modalQty.value,
      remarks: [...selectedRemarks.value]
    })
  }

  closeItemModal()
  showToastMsg('已加入订单')
}

function increaseQty(item) {
  item.quantity++
}

function decreaseQty(item) {
  if (item.quantity > 1) {
    item.quantity--
  } else {
    const idx = cartItems.value.indexOf(item)
    if (idx > -1) {
      cartItems.value.splice(idx, 1)
    }
  }
}

async function submitOrder() {
  try {
    const checkResult = await orderApi.checkFrequentAdd(route.params.tableId)
    
    if (checkResult.shouldWarn) {
      recentOrderCount.value = checkResult.recentOrderCount
      recentTotalAmount.value = checkResult.recentTotalAmount
      showFrequentWarning.value = true
    } else {
      doSubmitOrder()
    }
  } catch (e) {
    doSubmitOrder()
  }
}

function closeFrequentWarning() {
  showFrequentWarning.value = false
}

async function confirmAndSubmit() {
  showFrequentWarning.value = false
  await doSubmitOrder()
}

async function doSubmitOrder() {
  try {
    const items = cartItems.value.map(item => ({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      priceType: item.priceType,
      remarks: item.remarks
    }))

    await orderApi.create({
      tableId: route.params.tableId,
      items,
      waiterId: 'waiter1',
      waiterName: '服务员小王'
    })

    showToastMsg('下单成功，等待主管确认')
    cartItems.value = []
    
    setTimeout(() => {
      router.push('/waiter')
    }, 1500)
  } catch (e) {
    showToastMsg(e.error || '下单失败')
  }
}

function showToastMsg(msg) {
  toastMessage.value = msg
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

onMounted(() => {
  loadTable()
  loadCategories()
  loadMenu()
  loadExistingOrders()
})
</script>

<style scoped>
.order-page {
  height: 100vh;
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
}

.status-tag {
  padding: 4px 12px;
  border-radius: 20px;
  background: rgba(255,255,255,0.2);
  font-size: 13px;
}

.order-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.menu-sidebar {
  width: 100px;
  background: #fff;
  border-right: 1px solid #eee;
  overflow-y: auto;
}

.menu-cat {
  padding: 16px 8px;
  text-align: center;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  border-left: 3px solid transparent;
}

.menu-cat.active {
  background: #fff8f0;
  color: #ff6b35;
  border-left-color: #ff6b35;
  font-weight: 600;
}

.menu-list {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  background: #f5f5f5;
}

.menu-item {
  background: white;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.menu-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transform: translateY(-1px);
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 6px;
}

.item-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.price {
  color: #ff6b35;
  font-size: 18px;
  font-weight: bold;
}

.member-price {
  font-size: 12px;
  color: #52c41a;
}

.item-tags {
  margin-top: 6px;
  display: flex;
  gap: 6px;
}

.tag {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
}

.tag-warning {
  background: #fffbe6;
  color: #faad14;
}

.tag-success {
  background: #f6ffed;
  color: #52c41a;
}

.order-cart {
  width: 280px;
  background: white;
  border-left: 1px solid #eee;
  display: flex;
  flex-direction: column;
}

.cart-header {
  padding: 14px 16px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-title {
  font-size: 16px;
  font-weight: 600;
}

.cart-count {
  font-size: 13px;
  color: #999;
}

.cart-items {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}

.cart-item-info {
  flex: 1;
}

.cart-item-name {
  font-size: 14px;
  margin-bottom: 4px;
}

.cart-item-remarks {
  margin-bottom: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.remark-tag {
  font-size: 11px;
  padding: 1px 5px;
  background: #f0f0f0;
  border-radius: 3px;
  color: #666;
}

.cart-item-price {
  font-size: 13px;
  color: #ff6b35;
}

.price-type {
  margin-left: 6px;
  color: #999;
  font-size: 11px;
}

.cart-item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #666;
}

.qty-btn.plus {
  background: #ff6b35;
  color: white;
}

.qty {
  font-size: 15px;
  min-width: 20px;
  text-align: center;
}

.cart-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.cart-footer {
  padding: 14px 16px;
  border-top: 1px solid #eee;
}

.cart-total {
  margin-bottom: 12px;
  font-size: 15px;
}

.total-amount {
  color: #ff6b35;
  font-size: 24px;
  font-weight: bold;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  font-size: 17px;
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
  width: 420px;
  max-height: 80vh;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.warning-header {
  background: #fffbe6;
  color: #faad14;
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
  max-height: 60vh;
  overflow-y: auto;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
}

.price-section {
  margin-bottom: 20px;
}

.price-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.price-option {
  border: 2px solid #eee;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.price-option.active {
  border-color: #ff6b35;
  background: #fff8f0;
}

.price-label {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
}

.price-value {
  font-size: 18px;
  font-weight: bold;
  color: #ff6b35;
}

.remark-section {
  margin-bottom: 20px;
}

.remark-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.remark-tag-btn {
  padding: 8px 14px;
  border-radius: 20px;
  background: #f5f5f5;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.remark-tag-btn.active {
  background: #fff3e8;
  color: #ff6b35;
  border: 1px solid #ff6b35;
}

.qty-section {
  margin-bottom: 10px;
}

.qty-selector {
  display: flex;
  align-items: center;
  gap: 16px;
}

.qty-btn.minus {
  width: 36px;
  height: 36px;
  font-size: 20px;
}

.qty-num {
  font-size: 20px;
  min-width: 30px;
  text-align: center;
}

.qty-btn.plus {
  width: 36px;
  height: 36px;
  font-size: 20px;
}

.modal-footer {
  padding: 14px 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-footer .btn {
  flex: 1;
  padding: 10px;
}

.warning-modal .modal-body p {
  margin-bottom: 10px;
  font-size: 15px;
}

.warning-tip {
  margin-top: 16px;
  padding: 10px;
  background: #fffbe6;
  border-radius: 6px;
  color: #d48806;
  font-size: 13px;
}

.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  z-index: 2000;
  font-size: 15px;
}
</style>
