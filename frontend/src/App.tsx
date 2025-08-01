import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardPage from './pages/DashboardPage';
import CategoryPage from './pages/CategoryPage';
import ProductPage from './pages/ProductPage';
import ClientPage from './pages/ClientPage';
import NotFound from './pages/NotFound';
import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './components/AdminLayout';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Routes protégées avec layout Admin */}
          <Route
            path="/admin/*"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Routes>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="categories" element={<CategoryPage />} />
                    <Route path="products" element={<ProductPage />} />
                    <Route path="clients" element={<ClientPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AdminLayout>
              </PrivateRoute>
            }
          />

          {/* Redirection racine vers login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Page 404 globale */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
