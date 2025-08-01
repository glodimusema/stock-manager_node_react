import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Snackbar,
  Alert,
  Typography,
  CircularProgress,
  Stack,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Edit, Delete } from '@mui/icons-material';
import axiosClient from '../api/axiosClient';

interface Category {
  id: number;
  name: string;
}

export default function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchText, setSearchText] = useState('');

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);

  const [name, setName] = useState('');

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get<Category[]>('/categories');
      setCategories(res.data);
      setError(null);
    } catch {
      setError('Erreur lors du chargement des catégories');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const resetForm = () => {
    setName('');
  };

  const handleAddClick = () => {
    resetForm();
    setDialogMode('add');
    setCurrentCategory(null);
    setOpenDialog(true);
  };

  const handleEditClick = (category: Category) => {
    setName(category.name);
    setCurrentCategory(category);
    setDialogMode('edit');
    setOpenDialog(true);
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette catégorie ?')) return;
    try {
      await axiosClient.delete(`/categories/${id}`);
      setSnackbarSeverity('success');
      setSnackbarMsg('Catégorie supprimée avec succès');
      setSnackbarOpen(true);
      fetchCategories();
    } catch {
      setSnackbarSeverity('error');
      setSnackbarMsg('Erreur lors de la suppression');
      setSnackbarOpen(true);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setSnackbarSeverity('error');
      setSnackbarMsg('Le nom est requis');
      setSnackbarOpen(true);
      return;
    }
    try {
      const payload = { name: name.trim() };
      if (dialogMode === 'add') {
        await axiosClient.post('/categories', payload);
        setSnackbarSeverity('success');
        setSnackbarMsg('Catégorie ajoutée avec succès');
      } else if (dialogMode === 'edit' && currentCategory) {
        await axiosClient.put(`/categories/${currentCategory.id}`, payload);
        setSnackbarSeverity('success');
        setSnackbarMsg('Catégorie mise à jour avec succès');
      }
      setSnackbarOpen(true);
      setOpenDialog(false);
      fetchCategories();
    } catch {
      setSnackbarSeverity('error');
      setSnackbarMsg('Erreur lors de la sauvegarde');
      setSnackbarOpen(true);
    }
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nom', flex: 1, minWidth: 200 },
    {
      field: 'actions',
      headerName: 'Actions',
      type: 'actions',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<Edit />}
          label="Modifier"
          onClick={() => handleEditClick(params.row as Category)}
          showInMenu={false}
          key="edit"
        />,
        <GridActionsCellItem
          icon={<Delete />}
          label="Supprimer"
          onClick={() => handleDeleteClick(params.id as number)}
          showInMenu={false}
          key="delete"
        />,
      ],
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Gestion des Catégories
      </Typography>

      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <TextField
          label="Rechercher..."
          size="small"
          variant="outlined"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ width: 300 }}
        />
        <Button variant="contained" color="primary" onClick={handleAddClick}>
          Ajouter une catégorie
        </Button>
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <div style={{ height: 450, width: '100%' }}>
          <DataGrid
            rows={filteredCategories}
            columns={columns}
            pageSizeOptions={[5, 10]}
            initialState={{
              pagination: { paginationModel: { pageSize: 5, page: 0 } },
            }}
            disableRowSelectionOnClick
            getRowId={(row) => row.id}
          />
        </div>
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>{dialogMode === 'add' ? 'Ajouter une catégorie' : 'Modifier la catégorie'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Nom"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {dialogMode === 'add' ? 'Ajouter' : 'Modifier'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbarSeverity} onClose={() => setSnackbarOpen(false)} sx={{ width: '100%' }}>
          {snackbarMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
