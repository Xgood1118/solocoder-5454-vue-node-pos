const express = require('express')
const router = express.Router()
const { tables, orders } = require('../store')

const statusMap = {
  idle: '空闲',
  reserved: '已预定',
  ordered: '已下单',
  paid: '已结账',
  cleaning: '已清洁',
  dirty: '脏台'
}

function updateTableStatus(table, status) {
  table.status = status
  table.statusName = statusMap[status] || status
}

router.get('/', (req, res) => {
  const { area, status } = req.query
  let result = Array.from(tables.values())
  if (area) {
    result = result.filter(t => t.area === area)
  }
  if (status) {
    result = result.filter(t => t.status === status)
  }
  result.sort((a, b) => a.tableNumber.localeCompare(b.tableNumber))
  res.json(result)
})

router.get('/:id', (req, res) => {
  const table = tables.get(req.params.id)
  if (!table) {
    return res.status(404).json({ error: '桌台不存在' })
  }
  res.json(table)
})

router.post('/:id/status', (req, res) => {
  const { status, role } = req.body
  const table = tables.get(req.params.id)
  if (!table) {
    return res.status(404).json({ error: '桌台不存在' })
  }

  if (status === 'idle' && table.status === 'cleaning') {
    if (role !== 'cashier' && role !== 'manager' && role !== 'boss') {
      return res.status(403).json({ error: '只有收银员或主管才能确认清洁' })
    }
  }

  if (status === 'dirty' && table.status === 'paid') {
    updateTableStatus(table, 'dirty')
    return res.json(table)
  }

  if (status === 'cleaning' && table.status === 'dirty') {
    updateTableStatus(table, 'cleaning')
    return res.json(table)
  }

  if (status === 'idle' && table.status === 'cleaning') {
    updateTableStatus(table, 'idle')
    return res.json(table)
  }

  if (status === 'reserved' && table.status === 'idle') {
    updateTableStatus(table, 'reserved')
    return res.json(table)
  }

  updateTableStatus(table, status)
  res.json(table)
})

router.get('/:id/orders', (req, res) => {
  const table = tables.get(req.params.id)
  if (!table) {
    return res.status(404).json({ error: '桌台不存在' })
  }
  const tableOrders = Array.from(orders.values()).filter(o => o.tableId === req.params.id && o.status !== 'paid')
  res.json(tableOrders)
})

module.exports = router
