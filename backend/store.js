const { v4: uuidv4 } = require('uuid')

const tables = new Map()
const menuItems = new Map()
const orders = new Map()
const members = new Map()
const bills = new Map()
const employees = new Map()
const dailyStats = {
  date: null,
  totalRevenue: 0,
  cashRevenue: 0,
  wechatRevenue: 0,
  alipayRevenue: 0,
  creditRevenue: 0,
  orderCount: 0,
  dishSales: new Map(),
  drinkSales: new Map(),
  tableTurnovers: new Map(),
  waiterSales: new Map(),
  chefSales: new Map()
}

function initDailyStats() {
  const today = new Date().toISOString().split('T')[0]
  dailyStats.date = today
  dailyStats.totalRevenue = 0
  dailyStats.cashRevenue = 0
  dailyStats.wechatRevenue = 0
  dailyStats.alipayRevenue = 0
  dailyStats.creditRevenue = 0
  dailyStats.orderCount = 0
  dailyStats.dishSales.clear()
  dailyStats.drinkSales.clear()
  dailyStats.tableTurnovers.clear()
  dailyStats.waiterSales.clear()
  dailyStats.chefSales.clear()
}

function initTables() {
  tables.clear()
  for (let i = 1; i <= 20; i++) {
    const id = uuidv4()
    tables.set(id, {
      id,
      tableNumber: `A${i.toString().padStart(2, '0')}`,
      area: 'hall',
      areaName: '大厅',
      capacity: i <= 10 ? 4 : 6,
      status: 'idle',
      statusName: '空闲',
      currentOrderId: null
    })
  }
  for (let i = 1; i <= 6; i++) {
    const id = uuidv4()
    tables.set(id, {
      id,
      tableNumber: `B${i.toString().padStart(2, '0')}`,
      area: 'booth',
      areaName: '卡座',
      capacity: 2,
      status: 'idle',
      statusName: '空闲',
      currentOrderId: null
    })
  }
  for (let i = 1; i <= 4; i++) {
    const id = uuidv4()
    tables.set(id, {
      id,
      tableNumber: `VIP${i}`,
      area: 'private',
      areaName: '包间',
      capacity: 10,
      status: 'idle',
      statusName: '空闲',
      currentOrderId: null
    })
  }
}

function initMenu() {
  menuItems.clear()
  const coldDishes = [
    { name: '凉拌黄瓜', price: 18, memberPrice: 15, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '口水鸡', price: 38, memberPrice: 32, specialPrice: null, comboPrice: 35, station: 'kitchen' },
    { name: '夫妻肺片', price: 42, memberPrice: 36, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '皮蛋豆腐', price: 16, memberPrice: 12, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '麻酱拉皮', price: 22, memberPrice: 18, specialPrice: null, comboPrice: null, station: 'kitchen' }
  ]
  const hotDishes = [
    { name: '宫保鸡丁', price: 38, memberPrice: 32, specialPrice: null, comboPrice: 35, station: 'kitchen' },
    { name: '鱼香肉丝', price: 36, memberPrice: 30, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '麻婆豆腐', price: 28, memberPrice: 22, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '回锅肉', price: 42, memberPrice: 36, specialPrice: null, comboPrice: 40, station: 'kitchen' },
    { name: '水煮鱼', price: 68, memberPrice: 58, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '红烧肉', price: 58, memberPrice: 48, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '糖醋里脊', price: 48, memberPrice: 40, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '干煸豆角', price: 26, memberPrice: 20, specialPrice: null, comboPrice: null, station: 'kitchen' }
  ]
  const soups = [
    { name: '番茄蛋汤', price: 18, memberPrice: 15, specialPrice: null, comboPrice: null, station: 'soup' },
    { name: '紫菜蛋花汤', price: 16, memberPrice: 12, specialPrice: null, comboPrice: null, station: 'soup' },
    { name: '酸辣汤', price: 22, memberPrice: 18, specialPrice: null, comboPrice: null, station: 'soup' },
    { name: '排骨汤', price: 48, memberPrice: 40, specialPrice: null, comboPrice: null, station: 'soup' },
    { name: '老母鸡汤', price: 68, memberPrice: 58, specialPrice: null, comboPrice: null, station: 'soup' }
  ]
  const staples = [
    { name: '米饭', price: 3, memberPrice: 2, specialPrice: null, comboPrice: null, station: 'noodle' },
    { name: '牛肉面', price: 28, memberPrice: 24, specialPrice: null, comboPrice: null, station: 'noodle' },
    { name: '炸酱面', price: 22, memberPrice: 18, specialPrice: null, comboPrice: null, station: 'noodle' },
    { name: '饺子(半斤)', price: 25, memberPrice: 20, specialPrice: null, comboPrice: null, station: 'noodle' },
    { name: '包子(一笼)', price: 18, memberPrice: 15, specialPrice: null, comboPrice: null, station: 'noodle' }
  ]
  const drinks = [
    { name: '可乐', price: 8, memberPrice: 6, specialPrice: 5, comboPrice: null, station: 'bar' },
    { name: '雪碧', price: 8, memberPrice: 6, specialPrice: 5, comboPrice: null, station: 'bar' },
    { name: '青岛啤酒', price: 12, memberPrice: 10, specialPrice: 8, comboPrice: null, station: 'bar' },
    { name: '百威啤酒', price: 18, memberPrice: 15, specialPrice: 12, comboPrice: null, station: 'bar' },
    { name: '鲜榨橙汁', price: 28, memberPrice: 22, specialPrice: null, comboPrice: null, station: 'bar' },
    { name: '红酒', price: 128, memberPrice: 98, specialPrice: 88, comboPrice: null, station: 'bar' },
    { name: '白酒', price: 88, memberPrice: 68, specialPrice: null, comboPrice: null, station: 'bar' }
  ]
  const desserts = [
    { name: '布丁', price: 12, memberPrice: 10, specialPrice: null, comboPrice: null, station: 'kitchen' },
    { name: '冰淇淋', price: 15, memberPrice: 12, specialPrice: null, comboPrice: null, station: 'bar' },
    { name: '水果拼盘', price: 38, memberPrice: 30, specialPrice: null, comboPrice: null, station: 'bar' }
  ]

  const categories = [
    { key: 'cold', name: '凉菜', items: coldDishes },
    { key: 'hot', name: '热菜', items: hotDishes },
    { key: 'soup', name: '汤', items: soups },
    { key: 'staple', name: '主食', items: staples },
    { key: 'drink', name: '酒水', items: drinks },
    { key: 'dessert', name: '甜点', items: desserts }
  ]

  const remarkTags = ['少辣', '微辣', '中辣', '特辣', '不要香菜', '不要葱', '少盐', '清淡', '七分熟', '全熟', '加饭', '打包']

  categories.forEach(cat => {
    cat.items.forEach(item => {
      const id = uuidv4()
      menuItems.set(id, {
        id,
        name: item.name,
        category: cat.key,
        categoryName: cat.name,
        price: item.price,
        memberPrice: item.memberPrice,
        specialPrice: item.specialPrice,
        comboPrice: item.comboPrice,
        kitchenStation: item.station,
        remarkTags: remarkTags,
        salesCount: 0
      })
    })
  })
}

function initMembers() {
  members.clear()
  const sampleMembers = [
    { name: '张先生', phone: '13800138001', points: 2580, balance: 500, level: '金卡' },
    { name: '李女士', phone: '13800138002', points: 1200, balance: 200, level: '银卡' },
    { name: '王先生', phone: '13800138003', points: 800, balance: 0, level: '普通' },
    { name: '赵女士', phone: '13800138004', points: 5600, balance: 1000, level: '钻石' },
    { name: '陈先生', phone: '13800138005', points: 350, balance: 50, level: '普通' }
  ]
  sampleMembers.forEach(m => {
    const id = uuidv4()
    members.set(id, {
      id,
      name: m.name,
      phone: m.phone,
      points: m.points,
      balance: m.balance,
      level: m.level,
      createdAt: new Date()
    })
  })
}

function initEmployees() {
  employees.clear()
  const sampleEmployees = [
    { id: 'boss', name: '老板', role: 'boss', password: '123456', roleName: '老板' },
    { id: 'manager', name: '张主管', role: 'manager', password: '123456', roleName: '前台主管' },
    { id: 'cashier', name: '李收银', role: 'cashier', password: '123456', roleName: '收银员' },
    { id: 'chef1', name: '王大厨', role: 'chef', password: '123456', roleName: '厨师' },
    { id: 'waiter1', name: '服务员小王', role: 'waiter', password: '123456', roleName: '服务员' },
    { id: 'waiter2', name: '服务员小李', role: 'waiter', password: '123456', roleName: '服务员' },
    { id: 'waiter3', name: '服务员小张', role: 'waiter', password: '123456', roleName: '服务员' }
  ]
  sampleEmployees.forEach(e => {
    employees.set(e.id, { ...e })
  })
}

function initAll() {
  initDailyStats()
  initTables()
  initMenu()
  initMembers()
  initEmployees()
}

module.exports = {
  tables,
  menuItems,
  orders,
  members,
  bills,
  employees,
  dailyStats,
  initAll,
  initDailyStats
}
