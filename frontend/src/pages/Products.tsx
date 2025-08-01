import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import axiosClient from '../api/axiosClient';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  categoryId: number;
}

const ProductPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    sku: '',
    price: 0,
    categoryId: 0,
  });

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    const { data } = await axiosClient.get('/products');
    setProducts(data);
  };

  const fetchCategories = async () => {
    const { data } = await axiosClient.get('/categories');
    setCategories(data);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) : value,
    }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewProduct((prev) => ({
      ...prev,
      categoryId: parseInt(e.target.value),
    }));
  };

  const handleCreate = async () => {
    try {
      await axiosClient.post('/products', newProduct);
      fetchProducts();
      setOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nom', flex: 1 },
    { field: 'sku', headerName: 'SKU', flex: 1 },
    {
      field: 'price',
      headerName: 'Prix (€)',
      flex: 1,
      valueFormatter: (params: { value: any }) => `${params.value ?? 0} €`,
    },
    {
      field: 'categoryName',
      headerName: 'Catégorie',
      flex: 1,
      valueGetter: (params: any) => {
        const row = params?.row as Product | undefined;
        if (!row) return '';
        const cat = categories.find((c) => c.id === row.categoryId);
        return cat ? cat.name : '';
      },
    },
  ];

  return (
    <Box p={3}>
      <Typography variant="h5" gutterBottom>
        Produits
      </Typography>

      <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
        Ajouter un produit
      </Button>

      <TextField
        fullWidth
        placeholder="Rechercher un produit..."
        variant="outlined"
        size="small"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 2 }}
      />

      <DataGrid
        rows={filteredProducts}
        columns={columns}
        getRowId={(row) => row.id}
        autoHeight
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
              page: 0,
            },
          },
        }}
        pageSizeOptions={[10, 20, 50]}
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Ajouter un produit</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Nom" name="name" value={newProduct.name} onChange={handleInputChange} />
          <TextField label="SKU" name="sku" value={newProduct.sku} onChange={handleInputChange} />
          <TextField
            label="Prix"
            name="price"
            type="number"
            value={newProduct.price}
            onChange={handleInputChange}
          />
          <TextField select label="Catégorie" name="categoryId" value={newProduct.categoryId} onChange={handleCategoryChange}>
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>
                {cat.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreate}>
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductPage;
