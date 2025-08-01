import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import axiosClient from '../api/axiosClient';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

interface Client {
  id: number;
  name: string;
  email: string;
}

export default function ClientPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const [open, setOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '' });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = () => {
    setLoading(true);
    axiosClient
      .get('/clients')
      .then((res) => setClients(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleOpen = (client?: Client) => {
    if (client) {
      setEditClient(client);
      setFormData({ name: client.name, email: client.email });
    } else {
      setEditClient(null);
      setFormData({ name: '', email: '' });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditClient(null);
    setFormData({ name: '', email: '' });
  };

  const handleSave = () => {
    if (editClient) {
      axiosClient
        .put(`/clients/${editClient.id}`, formData)
        .then(fetchClients)
        .finally(handleClose);
    } else {
      axiosClient.post('/clients', formData).then(() => {
        fetchClients();
        handleClose();
      });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Supprimer ce client ?')) {
      axiosClient.delete(`/clients/${id}`).then(fetchClients);
    }
  };

  const filteredClients = clients.filter((client) =>
    (client.name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nom', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Button
            size="small"
            onClick={() => handleOpen(params.row)}
            startIcon={<EditIcon />}
          >
            Modifier
          </Button>
          <Button
            size="small"
            color="error"
            onClick={() => handleDelete(params.row.id)}
            startIcon={<DeleteIcon />}
          >
            Supprimer
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Gestion des clients</Typography>
        <Button variant="contained" onClick={() => handleOpen()} startIcon={<AddIcon />}>
          Ajouter
        </Button>
      </Box>

      <TextField
        label="Recherche par nom"
        variant="outlined"
        fullWidth
        margin="normal"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Box height={400}>
        <DataGrid
          rows={filteredClients}
          columns={columns}
          loading={loading}
          getRowId={(row) => row.id}
        />
      </Box>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editClient ? 'Modifier client' : 'Ajouter client'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Nom"
            fullWidth
            margin="normal"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button onClick={handleSave} variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
