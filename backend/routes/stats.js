const express = require('express')
const router = express.Router()
const { dailyStats, bills, tables, orders, menuItems, employees } = require('../store')

function getStats() {
  const dishTop10 = Array.from(dailyStats.dishSales.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }))
  
  const drinkTop10 = Array.from(dailyStats.drinkSales.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }))
  
  const tableTurnoverList = Array.from(dailyStats.tableTurnovers.entries())
    .map(([tableId, count]) => {
      const table = tables.get(tableId)
      return {
        tableId,
        tableNumber: table?.tableNumber || '',
        area: table?.areaName || '',
        count
      }
    })
    .sort((a, b) => b.count - a.count)
  
  const waiterSalesList = Array.from(dailyStats.waiterSales.entries())
    .map(([waiterId, data]) => ({
      waiterId,
      name: data.name,
      amount: data.amount,
      commission: data.commission
    }))
    .sort((a, b) => b.amount - a.amount)
  
  const chefSalesList = Array.from(dailyStats.chefSales.entries())
    .map(([chefId, data]) => ({
      chefId,
      name: data.name,
      amount: data.amount,
      dishCount: data.dishCount
    }))
    .sort((a, b) => b.dishCount - a.dishCount)
  
  const avgOrderPrice = dailyStats.orderCount > 0 
    ? Math.round(dailyStats.totalRevenue / dailyStats.orderCount * 100) / 100 
    : 0

  const today = new Date().toISOString().split('T')[0]
  const todayBills = Array.from(bills.values()).filter(b => b.createdAt.startsWith(today))
  const creditBills = todayBills.filter(b => b.isCredit)
  
  return {
    date: dailyStats.date,
    totalRevenue: dailyStats.totalRevenue,
    cashRevenue: dailyStats.cashRevenue,
    wechatRevenue: dailyStats.wechatRevenue,
    alipayRevenue: dailyStats.alipayRevenue,
    creditRevenue: dailyStats.creditRevenue,
    thirdPartyRevenue: dailyStats.wechatRevenue + dailyStats.alipayRevenue,
    orderCount: dailyStats.orderCount,
    avgOrderPrice,
    dishTop10,
    drinkTop10,
    tableTurnovers: tableTurnoverList,
    waiterSales: waiterSalesList,
    chefSales: chefSalesList,
    creditBills: creditBills.length,
    creditBillCount: creditBills.length,
    totalTurnover: tableTurnoverList.reduce((sum, t) => sum + t.count, 0)
  }
}

router.get('/summary', (req, res) => {
  const stats = getStats()
  res.json(stats)
})

router.get('/reconciliation', (req, res) => {
  const stats = getStats()
  
  const today = new Date().toISOString().split('T')[0]
  const todayBills = Array.from(bills.values()).filter(b => b.createdAt.startsWith(today))
  
  const wechatBills = todayBills.filter(b => b.paymentMethod === 'wechat')
  const alipayBills = todayBills.filter(b => b.paymentMethod === 'alipay')
  
  res.json({
    date: stats.date,
    cash: {
      expected: stats.cashRevenue,
      actual: stats.cashRevenue,
      difference: 0,
      isShort: false
    },
    wechat: {
      count: wechatBills.length,
      amount: stats.wechatRevenue,
      expectedCount: wechatBills.length,
      expectedAmount: stats.wechatRevenue
    },
    alipay: {
      count: alipayBills.length,
      amount: stats.alipayRevenue,
      expectedCount: alipayBills.length,
      expectedAmount: stats.alipayRevenue
    },
    credit: {
      amount: stats.creditRevenue,
      count: stats.creditBillCount
    },
    totalExpected: stats.totalRevenue + stats.creditRevenue,
    totalActual: stats.totalRevenue + stats.creditRevenue,
    totalDifference: 0
  })
})

router.get('/waiters/:id', (req, res) => {
  const waiterData = dailyStats.waiterSales.get(req.params.id)
  if (!waiterData) {
    return res.status(404).json({ error: '没有该服务员数据' })
  }
  
  const employee = employees.get(req.params.id)
  
  res.json({
    waiterId: req.params.id,
    name: employee?.name || waiterData.name,
    totalSales: waiterData.amount,
    commission: waiterData.commission,
    commissionRate: '2%'
  })
})

module.exports = router
