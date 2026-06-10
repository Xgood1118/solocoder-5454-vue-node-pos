const express = require('express')
const router = express.Router()
const { orders } = require('../store')

router.get('/kitchen', (req, res) => {
  const { station } = req.query
  const activeStatuses = ['pending_make', 'making', 'done']
  
  let result = Array.from(orders.values())
    .filter(o => activeStatuses.includes(o.status))
    .map(o => {
      let items = o.items.filter(i => 
        activeStatuses.includes(i.status) && 
        (station ? i.kitchenStation === station : i.kitchenStation !== 'bar')
      )
      if (station) {
        items = items.filter(i => i.kitchenStation === station)
      } else {
        items = items.filter(i => i.kitchenStation !== 'bar')
      }
      return { ...o, items }
    })
    .filter(o => o.items.length > 0)
  
  result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  res.json(result)
})

router.get('/bar', (req, res) => {
  const activeStatuses = ['pending_make', 'making', 'done']
  
  let result = Array.from(orders.values())
    .filter(o => activeStatuses.includes(o.status))
    .map(o => {
      const items = o.items.filter(i => 
        activeStatuses.includes(i.status) && 
        i.kitchenStation === 'bar'
      )
      return { ...o, items }
    })
    .filter(o => o.items.length > 0)
  
  result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  res.json(result)
})

router.post('/item/:itemId/start', (req, res) => {
  const allOrders = Array.from(orders.values())
  for (const order of allOrders) {
    const item = order.items.find(i => i.id === req.params.itemId)
    if (item) {
      item.status = 'making'
      item.statusName = '制作中'
      item.startedAt = new Date().toISOString()
      return res.json({ order, item })
    }
  }
  res.status(404).json({ error: '订单项不存在' })
})

router.post('/item/:itemId/done', (req, res) => {
  const allOrders = Array.from(orders.values())
  for (const order of allOrders) {
    const item = order.items.find(i => i.id === req.params.itemId)
    if (item) {
      item.status = 'done'
      item.statusName = '已出'
      item.doneAt = new Date().toISOString()
      return res.json({ order, item })
    }
  }
  res.status(404).json({ error: '订单项不存在' })
})

router.post('/item/:itemId/serve', (req, res) => {
  const allOrders = Array.from(orders.values())
  for (const order of allOrders) {
    const item = order.items.find(i => i.id === req.params.itemId)
    if (item) {
      item.status = 'served'
      item.statusName = '已上'
      item.servedAt = new Date().toISOString()
      
      const allServed = order.items.every(i => i.status === 'served' || i.status === 'cancelled')
      if (allServed && order.status !== 'paid') {
        order.status = 'served'
        order.statusName = '已上'
      }
      
      return res.json({ order, item })
    }
  }
  res.status(404).json({ error: '订单项不存在' })
})

module.exports = router
