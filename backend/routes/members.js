const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { members } = require('../store')

router.get('/', (req, res) => {
  const { phone, name } = req.query
  let result = Array.from(members.values())
  
  if (phone) {
    result = result.filter(m => m.phone.includes(phone))
  }
  if (name) {
    result = result.filter(m => m.name.includes(name))
  }
  
  res.json(result)
})

router.get('/:id', (req, res) => {
  const member = members.get(req.params.id)
  if (!member) {
    return res.status(404).json({ error: '会员不存在' })
  }
  res.json(member)
})

router.post('/', (req, res) => {
  const { name, phone, level = '普通' } = req.body
  
  if (!name || !phone) {
    return res.status(400).json({ error: '姓名和手机号不能为空' })
  }

  const existing = Array.from(members.values()).find(m => m.phone === phone)
  if (existing) {
    return res.status(400).json({ error: '该手机号已注册会员' })
  }

  const id = uuidv4()
  const member = {
    id,
    name,
    phone,
    points: 0,
    balance: 0,
    level,
    createdAt: new Date().toISOString()
  }
  
  members.set(id, member)
  res.status(201).json(member)
})

router.put('/:id', (req, res) => {
  const member = members.get(req.params.id)
  if (!member) {
    return res.status(404).json({ error: '会员不存在' })
  }
  
  const { name, phone, level } = req.body
  if (name) member.name = name
  if (phone) member.phone = phone
  if (level) member.level = level
  
  res.json(member)
})

router.post('/:id/recharge', (req, res) => {
  const { amount } = req.body
  const member = members.get(req.params.id)
  
  if (!member) {
    return res.status(404).json({ error: '会员不存在' })
  }
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: '充值金额必须大于0' })
  }
  
  member.balance = Math.round((member.balance + amount) * 100) / 100
  
  res.json({
    member,
    recharged: amount,
    newBalance: member.balance
  })
})

module.exports = router
