
const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('pages/PageHome.vue'),
        name: 'Home'
      },
      { 
        path: '/about',
        component: () => import('pages/PageAbout.vue'),
        name: 'About'
      },
      {
        path: '/cookie-clicker',
        component: () => import('pages/PageCookieClicker.vue'),
        name: 'CookieClicker'
      },
      {
        path: '/cookie-baking-game',
        component: () => import('pages/PageCookieBakingGame.vue'),
        name: 'CookieBakingGame'
      },
      {
        path: '/cookie-decorating',
        component: () => import('pages/PageCookieDecorating.vue'),
        name: 'CookieDecorating'
      }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '*',
    component: () => import('pages/Error404.vue')
  }
]

export default routes
