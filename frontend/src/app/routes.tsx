import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router';

import Home from './components/Home';
import ProductDetail from './components/ProductDetail';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/product/:id',
    element: <ProductDetail />
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);
