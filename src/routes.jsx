import { RootLayout } from './components/RootLayout'
import NotFoundPage from './pages/NotFoundPage'
import ProductListPage from './pages/ProductListPage'
import RouteError from './pages/RouteError'

export const routes = [
  {
    element: <RootLayout />,
    children: [
      {
        // A pathless route, so errors still render inside the header and footer layout.
        errorElement: <RouteError />,
        children: [
          { index: true, element: <ProductListPage /> },
          {
            path: 'product/:id',
            // Code splitting: the detail page is downloaded only when first opened.
            lazy: async () => ({ Component: (await import('./pages/ProductDetailPage')).default }),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
