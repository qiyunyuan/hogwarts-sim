import { createRouter, createWebHashHistory } from 'vue-router'
import StartMenuView from '@/views/StartMenuView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'start',
      component: StartMenuView
    },
    {
      path: '/create',
      name: 'create',
      component: () => import('@/views/CharacterCreateView.vue')
    },
    {
      path: '/play',
      name: 'play',
      component: () => import('@/views/GamePlayView.vue')
    }
  ]
})

export default router
