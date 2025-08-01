import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  List,
  ListItemButton,
  ListItemText,
  Collapse,
  Divider,
} from '@mui/material';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [openCategories, setOpenCategories] = useState(false);
  const [openProducts, setOpenProducts] = useState(false);
  const [openClients, setOpenClients] = useState(false);

  const location = useLocation();

  const toggleCategories = () => setOpenCategories((o) => !o);
  const toggleProducts = () => setOpenProducts((o) => !o);
  const toggleClients = () => setOpenClients((o) => !o);

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <Box display="flex" minHeight="100vh" bgcolor="#121212" color="white">
      {/* Sidebar */}
      <Box
        sx={{
          width: 260,
          bgcolor: '#1e1e1e',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          p: 2,
          borderRight: '1px solid #333',
        }}
      >
        {/* Logo rond */}
        <Avatar
          src="/logo192.png"
          alt="Logo"
          sx={{ width: 80, height: 80, mb: 1, bgcolor: '#333' }}
        />
        {/* Nom ou numéro utilisateur */}
        <Typography variant="h6" sx={{ mb: 3 }}>
          {user?.name || user?.phone || 'Utilisateur'}
        </Typography>

        <Divider sx={{ width: '100%', mb: 2, borderColor: '#444' }} />

        {/* Menu */}
        <List component="nav" sx={{ width: '100%' }}>
          {/* Dashboard */}
          <ListItemButton
            component={Link}
            to="/admin/dashboard"
            selected={isActive('/admin/dashboard')}
            sx={{ color: 'white' }}
          >
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Categories sous-menu */}
          <ListItemButton
            onClick={toggleCategories}
            sx={{ color: 'white' }}
            selected={isActive('/admin/categories')}
          >
            <ListItemText primary="Catégories" />
            {openCategories ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={openCategories} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={{ pl: 4 }}>
              <ListItemButton
                component={Link}
                to="/admin/categories"
                selected={location.pathname === '/admin/categories'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Liste Catégories" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/admin/categories/add"
                selected={location.pathname === '/admin/categories/add'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Ajouter Catégorie" />
              </ListItemButton>
            </List>
          </Collapse>

          {/* Products sous-menu */}
          <ListItemButton
            onClick={toggleProducts}
            sx={{ color: 'white' }}
            selected={isActive('/admin/products')}
          >
            <ListItemText primary="Produits" />
            {openProducts ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={openProducts} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={{ pl: 4 }}>
              <ListItemButton
                component={Link}
                to="/admin/products"
                selected={location.pathname === '/admin/products'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Liste Produits" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/admin/products/add"
                selected={location.pathname === '/admin/products/add'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Ajouter Produit" />
              </ListItemButton>
            </List>
          </Collapse>

          {/* Clients sous-menu */}
          <ListItemButton
            onClick={toggleClients}
            sx={{ color: 'white' }}
            selected={isActive('/admin/clients')}
          >
            <ListItemText primary="Clients" />
            {openClients ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={openClients} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={{ pl: 4 }}>
              <ListItemButton
                component={Link}
                to="/admin/clients"
                selected={location.pathname === '/admin/clients'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Liste Clients" />
              </ListItemButton>
              <ListItemButton
                component={Link}
                to="/admin/clients/add"
                selected={location.pathname === '/admin/clients/add'}
                sx={{ color: 'white' }}
              >
                <ListItemText primary="Ajouter Client" />
              </ListItemButton>
            </List>
          </Collapse>
        </List>
      </Box>

      {/* Content */}
      <Box flex={1} p={3} bgcolor="#fafafa" color="black" minHeight="100vh">
        {children}
      </Box>
    </Box>
  );
}
