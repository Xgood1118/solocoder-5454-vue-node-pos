require('dotenv').config()
const express = require('express')
const cors = require('cors')

const { initAll } = require('./store')

const tablesRouter = require('./routes/tables')
const menuRouter = require('./routes/menu')
const ordersRouter = require('./routes/orders')
const kdsRouter = require('./routes/kds')
const billsRouter = require('./routes/bills')
const membersRouter = require('./routes/members')
const authRouter = require('./routes/auth')
const statsRouter = require('./routes/stats')

const app = express()
const PORT = process.env.PORT || 3001

initAll()

app.use(cors())
app.use(express.json())

app.use('/api/tables', tablesRouter)
app.use('/api/menu', menuRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/kds', kdsRouter)
app.use('/api/bills', billsRouter)
app.use('/api/members', membersRouter)
app.use('/api/auth', authRouter)
app.use('/api/stats', statsRouter)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`餐厅POS系统后端已启动，端口: ${PORT}`)
  console.log(`API 地址: http://localhost:${PORT}/api`)
})
