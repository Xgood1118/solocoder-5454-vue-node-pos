const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { bills, orders, tables, members, dailyStats, menuItems } = require('../store')

function isTuesday() {
  return new Date().getDay() === 2
}

function calculateCommission(actualPaid, isCredit, waiterId, chefSalesData) {
  if (isCredit) return 0
  return Math.round(actualPaid * 0.02 * 100) / 100
}

router.post('/', (req, res) => {
  const { 
    tableId, 
    orderIds, 
    memberId, 
    paymentMethod, 
    usePoints,
    pointsUsed,
    useBalance,
    isCredit,
    cashierId,
    cashierName
  } = req.body

  const table = tables.get(tableId)
  if (!table) {
    return res.status(404).json({ error: '桌台不存在' })
  }

  const orderList = orderIds.map(id => orders.get(id)).filter(Boolean)
  if (orderList.length === 0) {
    return res.status(400).json({ error: '没有有效的订单' })
  }

  let totalAmount = orderList.reduce((sum, o) => {
    return sum + o.items
      .filter(i => i.status !== 'cancelled')
      .reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  }, 0)

  let member = null
  let memberDiscount = 0
  let pointsEarned = 0
  let pointsDeductionAmount = 0
  let balanceUsed = 0
  let actualPointsUsed = 0

  if (memberId) {
    member = members.get(memberId)
    if (!member) {
      return res.status(404).json({ error: '会员不存在' })
    }
    
    if (isTuesday()) {
      memberDiscount = Math.round(totalAmount * 0.1 * 100) / 100
    }
  }

  const afterDiscount = Math.round((totalAmount - memberDiscount) * 100) / 100

  if (usePoints && member && !useBalance) {
    const maxPointsDeduction = Math.floor(member.points / 100)
    actualPointsUsed = Math.min(pointsUsed || maxPointsDeduction * 100, maxPointsDeduction * 100)
    actualPointsUsed = Math.min(actualPointsUsed, Math.floor(afterDiscount * 100))
    pointsDeductionAmount = Math.floor(actualPointsUsed / 100)
  }

  if (useBalance && member && !usePoints) {
    balanceUsed = Math.min(member.balance, afterDiscount - pointsDeductionAmount)
    balanceUsed = Math.round(balanceUsed * 100) / 100
  }

  const actualPaid = Math.round((afterDiscount - pointsDeductionAmount - balanceUsed) * 100) / 100

  const billId = uuidv4()
  const bill = {
    id: billId,
    tableId,
    tableNumber: table.tableNumber,
    orderIds,
    totalAmount,
    memberDiscount,
    pointsDeductionAmount,
    pointsUsed: actualPointsUsed,
    balanceUsed,
    paymentMethod,
    paymentMethodName: getPaymentMethodName(paymentMethod),
    actualPaid,
    isCredit: isCredit || false,
    memberId: memberId || null,
    memberName: member ? member.name : null,
    cashierId: cashierId || 'cashier',
    cashierName: cashierName || '李收银',
    waiterId: orderList[0]?.waiterId,
    waiterName: orderList[0]?.waiterName,
    createdAt: new Date().toISOString()
  }

  bills.set(billId, bill)

  orderList.forEach(order => {
    order.status = 'paid'
    order.statusName = '已结账'
    order.billId = billId
    
    order.items.forEach(item => {
      if (item.status !== 'cancelled') {
        const menuItem = menuItems.get(item.menuItemId)
        if (menuItem) {
          menuItem.salesCount += item.quantity
        }
      }
    })
  })

  table.status = 'dirty'
  table.statusName = '脏台'
  table.currentOrderId = null

  if (member) {
    if (actualPointsUsed > 0) {
      member.points -= actualPointsUsed
    }
    if (balanceUsed > 0) {
      member.balance = Math.round((member.balance - balanceUsed) * 100) / 100
    }
    if (!isCredit) {
      pointsEarned = Math.floor(actualPaid)
      member.points += pointsEarned
    }
  }

  if (!isCredit) {
    dailyStats.totalRevenue += actualPaid
    dailyStats.orderCount++
    
    if (paymentMethod === 'cash') {
      dailyStats.cashRevenue += actualPaid
    } else if (paymentMethod === 'wechat') {
      dailyStats.wechatRevenue += actualPaid
    } else if (paymentMethod === 'alipay') {
      dailyStats.alipayRevenue += actualPaid
    }

    const currentTurnover = dailyStats.tableTurnovers.get(tableId) || 0
    dailyStats.tableTurnovers.set(tableId, currentTurnover + 1)

    const waiterId = orderList[0]?.waiterId
    if (waiterId) {
      const currentWaiterSales = dailyStats.waiterSales.get(waiterId) || { amount: 0, commission: 0, name: orderList[0]?.waiterName }
      currentWaiterSales.amount += actualPaid
      currentWaiterSales.commission = Math.round(currentWaiterSales.amount * 0.02 * 100) / 100
      dailyStats.waiterSales.set(waiterId, currentWaiterSales)
    }

    orderList.forEach(order => {
      order.items.forEach(item => {
        if (item.status !== 'cancelled') {
          if (item.category === 'drink') {
            const current = dailyStats.drinkSales.get(item.name) || 0
            dailyStats.drinkSales.set(item.name, current + item.quantity)
          } else {
            const current = dailyStats.dishSales.get(item.name) || 0
            dailyStats.dishSales.set(item.name, current + item.quantity)
          }
          if (item.kitchenStation === 'kitchen' || item.kitchenStation === 'soup' || item.kitchenStation === 'noodle') {
            const chefId = 'chef1'
            const currentChefSales = dailyStats.chefSales.get(chefId) || { amount: 0, dishCount: 0, name: '王大厨' }
            currentChefSales.amount += item.unitPrice * item.quantity
            currentChefSales.dishCount += item.quantity
            dailyStats.chefSales.set(chefId, currentChefSales)
          }
        }
      })
    })
  } else {
    dailyStats.creditRevenue += actualPaid
  }

  res.status(201).json({
    bill,
    pointsEarned
  })
})

function getPaymentMethodName(method) {
  const map = {
    cash: '现金',
    wechat: '微信',
    alipay: '支付宝',
    member_balance: '会员余额',
    credit: '挂账'
  }
  return map[method] || method
}

router.get('/', (req, res) => {
  const { date, isCredit } = req.query
  let result = Array.from(bills.values())
  
  if (date) {
    result = result.filter(b => b.createdAt.startsWith(date))
  }
  if (isCredit !== undefined) {
    result = result.filter(b => b.isCredit === (isCredit === 'true'))
  }
  
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  res.json(result)
})

router.get('/:id', (req, res) => {
  const bill = bills.get(req.params.id)
  if (!bill) {
    return res.status(404).json({ error: '账单不存在' })
  }
  res.json(bill)
})

module.exports = router
