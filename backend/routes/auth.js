const express = require('express')
const router = express.Router()
const { employees } = require('../store')

router.post('/login', (req, res) => {
  const { id, password } = req.body
  
  const employee = employees.get(id)
  if (!employee) {
    return res.status(401).json({ error: '账号不存在' })
  }
  
  if (employee.password !== password) {
    return res.status(401).json({ error: '密码错误' })
  }
  
  res.json({
    id: employee.id,
    name: employee.name,
    role: employee.role,
    roleName: employee.roleName
  })
})

router.get('/employees', (req, res) => {
  const { role } = req.query
  let result = Array.from(employees.values())
  
  if (role) {
    result = result.filter(e => e.role === role)
  }
  
  result = result.map(e => ({
    id: e.id,
    name: e.name,
    role: e.role,
    roleName: e.roleName
  }))
  
  res.json(result)
})

module.exports = router
