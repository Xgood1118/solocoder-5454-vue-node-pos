import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/waiter'
  },
  {
    path: '/waiter',
    name: 'Waiter',
    component: () => import('../views/WaiterView.vue'),
    meta: { title: '服务员点单' }
  },
  {
    path: '/waiter/order/:tableId',
    name: 'Order',
    component: () => import('../views/OrderView.vue'),
    meta: { title: '点单' }
  },
  {
    path: '/kds/kitchen',
    name: 'KDSKitchen',
    component: () => import('../views/KDSKitchenView.vue'),
    meta: { title: '厨房KDS' }
  },
  {
    path: '/kds/soup',
    name: 'KDSSoup',
    component: () => import('../views/KDSSoupView.vue'),
    meta: { title: '煲汤区' }
  },
  {
    path: '/kds/noodle',
    name: 'KDSNoodle',
    component: () => import('../views/KDSNoodleView.vue'),
    meta: { title: '面点区' }
  },
  {
    path: '/kds/bar',
    name: 'KDSBar',
    component: () => import('../views/KDSBarView.vue'),
    meta: { title: '吧台酒水' }
  },
  {
    path: '/cashier',
    name: 'Cashier',
    component: () => import('../views/CashierView.vue'),
    meta: { title: '收银台' }
  },
  {
    path: '/cashier/bill/:tableId',
    name: 'Bill',
    component: () => import('../views/BillView.vue'),
    meta: { title: '结账' }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/AdminView.vue'),
    meta: { title: '管理后台', requiresAuth: true }
  },
  {
    path: '/admin/stats',
    name: 'AdminStats',
    component: () => import('../views/AdminView.vue'),
    meta: { title: '日清报表', requiresAuth: true }
  },
  {
    path: '/admin/members',
    name: 'AdminMembers',
    component: () => import('../views/AdminView.vue'),
    meta: { title: '会员管理', requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: '登录' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - 餐厅收银系统'
  }
  next()
})

export default router
