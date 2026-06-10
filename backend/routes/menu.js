const express = require('express')
const router = express.Router()
const { menuItems } = require('../store')

router.get('/', (req, res) => {
  const { category } = req.query
  let result = Array.from(menuItems.values())
  if (category) {
    result = result.filter(m => m.category === category)
  }
  res.json(result)
})

router.get('/categories', (req, res) => {
  const categories = [
    { key: 'cold', name: '凉菜' },
    { key: 'hot', name: '热菜' },
    { key: 'soup', name: '汤' },
    { key: 'staple', name: '主食' },
    { key: 'drink', name: '酒水' },
    { key: 'dessert', name: '甜点' }
  ]
  res.json(categories)
})

router.get('/:id', (req, res) => {
  const item = menuItems.get(req.params.id)
  if (!item) {
    return res.status(404).json({ error: '菜品不存在' })
  }
  res.json(item)
})

module.exports = router
