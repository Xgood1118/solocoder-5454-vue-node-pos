const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { orders, tables, menuItems, dailyStats } = require('../store')

const statusMap = {
  pending_confirm: '待确认',
  pending_make: '待制作',
  making: '制作中',
  done: '已出',
  served: '已上',
  paid: '已结账',
  cancelled: '已作废'
}

function updateOrderStatus(order, status) {
  order.status = status
  order.statusName = statusMap[status] || status
}

router.get('/', (req, res) => {
  const { status, tableId, kitchenStation } = req.query
  let result = Array.from(orders.values())
  if (status) {
    result = result.filter(o => o.status === status)
  }
  if (tableId) {
    result = result.filter(o => o.tableId === tableId)
  }
  if (kitchenStation) {
    result = result.filter(o => 
      o.items.some(item => item.kitchenStation === kitchenStation)
    )
    result = result.map(o => ({
      ...o,
      items: o.items.filter(item => item.kitchenStation === kitchenStation)
    }))
  }
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  res.json(result)
})

router.get('/:id', (req, res) => {
  const order = orders.get(req.params.id)
  if (!order) {
    return res.status(404).json({ error: '订单不存在' })
  }
  res.json(order)
})

router.post('/', (req, res) => {
  const { tableId, items, waiterId, waiterName } = req.body
  
  const table = tables.get(tableId)
  if (!table) {
    return res.status(404).json({ error: '桌台不存在' })
  }

  const orderItems = items.map(item => {
    const menuItem = menuItems.get(item.menuItemId)
    if (!menuItem) {
      throw new Error('菜品不存在')
    }
    let unitPrice = menuItem.price
    if (item.priceType === 'member' && menuItem.memberPrice) {
      unitPrice = menuItem.memberPrice
    } else if (item.priceType === 'special' && menuItem.specialPrice) {
      unitPrice = menuItem.specialPrice
    } else if (item.priceType === 'combo' && menuItem.comboPrice) {
      unitPrice = menuItem.comboPrice
    }
    return {
      id: uuidv4(),
      menuItemId: menuItem.id,
      name: menuItem.name,
      quantity: item.quantity,
      unitPrice,
      priceType: item.priceType || 'normal',
      remarks: item.remarks || [],
      kitchenStation: menuItem.kitchenStation,
      status: 'pending_confirm',
      statusName: '待确认',
      category: menuItem.category
    }
  })

  const totalAmount = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  const orderId = uuidv4()
  const order = {
    id: orderId,
    tableId,
    tableNumber: table.tableNumber,
    items: orderItems,
    status: 'pending_confirm',
    statusName: '待确认',
    totalAmount,
    waiterId: waiterId || 'waiter1',
    waiterName: waiterName || '服务员小王',
    createdAt: new Date().toISOString(),
    cancelReason: null
  }

  orders.set(orderId, order)

  if (table.status === 'idle' || table.status === 'reserved') {
    table.status = 'ordered'
    table.statusName = '已下单'
  }
  table.currentOrderId = orderId

  res.status(201).json(order)
})

router.post('/:id/confirm', (req, res) => {
  const order = orders.get(req.params.id)
  if (!order) {
    return res.status(404).json({ error: '订单不存在' })
  }
  if (order.status !== 'pending_confirm') {
    return res.status(400).json({ error: '订单状态不允许确认' })
  }
  
  updateOrderStatus(order, 'pending_make')
  order.items.forEach(item => {
    item.status = 'pending_make'
    item.statusName = '待制作'
  })
  
  res.json(order)
})

router.post('/:id/cancel', (req, res) => {
  const { reason } = req.body
  const order = orders.get(req.params.id)
  if (!order) {
    return res.status(404).json({ error: '订单不存在' })
  }
  
  updateOrderStatus(order, 'cancelled')
  order.cancelReason = reason || '客人退单'
  order.items.forEach(item => {
    item.status = 'cancelled'
    item.statusName = '已作废'
  })
  
  res.json(order)
})

router.post('/:id/item-status', (req, res) => {
  const { itemId, status, kitchenStation } = req.body
  const order = orders.get(req.params.id)
  if (!order) {
    return res.status(404).json({ error: '订单不存在' })
  }

  const item = order.items.find(i => i.id === itemId)
  if (!item) {
    return res.status(404).json({ error: '订单项不存在' })
  }

  const itemStatusMap = {
    pending_make: '待制作',
    making: '制作中',
    done: '已出',
    served: '已上',
    cancelled: '已作废'
  }
  item.status = status
  item.statusName = itemStatusMap[status] || status

  const allSameStatus = order.items
    .filter(i => !kitchenStation || i.kitchenStation === kitchenStation)
    .every(i => i.status === status)
  if (allSameStatus && order.status !== 'paid') {
    updateOrderStatus(order, status)
  }

  res.json(order)
})

router.get('/check/frequent-add', (req, res) => {
  const { tableId } = req.query
  const now = new Date()
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)
  
  const recentOrders = Array.from(orders.values()).filter(o => 
    o.tableId === tableId && 
    new Date(o.createdAt) >= fiveMinutesAgo &&
    o.status !== 'cancelled'
  )
  
  const totalAmount = recentOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  const shouldWarn = recentOrders.length >= 3 && totalAmount > 200
  
  res.json({
    recentOrderCount: recentOrders.length,
    recentTotalAmount: totalAmount,
    shouldWarn
  })
})

module.exports = router
