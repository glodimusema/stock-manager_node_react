import React, { useEffect, useState, useRef } from 'react';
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

// Excel
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// PDF
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import autoTable from 'jspdf-autotable';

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
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const pdfRef = useRef<HTMLDivElement>(null);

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

  const fetchFilteredProducts = async () => {
    if (!startDate || !endDate) {
      alert('Veuillez sélectionner les deux dates');
      return;
    }
    try {
      const { data } = await axiosClient.get('/products/filter', {
        params: { start: startDate, end: endDate },
      });
      setProducts(data);
    } catch (error) {
      console.error('Erreur lors du chargement filtré:', error);
    }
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

  const fetchAndDownloadFilteredProduct = async () => {
  if (!startDate || !endDate) {
    alert('Veuillez sélectionner les deux dates');
    return;
  }
  try {
    const { data } = await axiosClient.get('/products/filter', {
      params: { start: startDate, end: endDate },
    });

    // Génération du PDF
    const doc = new jsPDF();

    doc.text('Liste des produits filtrés', 14, 10);
    autoTable(doc, {
      startY: 20,
      head: [['Nom', 'SKU', 'Prix', 'Unité', 'Catégorie', 'Date de création']],
      body: data.map((prod: any) => [
        prod.name,
        prod.sku,
        prod.price,
        prod.unit,
        prod.category?.name || '',
        new Date(prod.createdAt).toLocaleDateString()
      ])
    });

    doc.save('produits_filtres.pdf');
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
  }
  };


  const fetchAndDownloadFilteredProducts = async () => {
  if (!startDate || !endDate) {
    alert('Veuillez sélectionner les deux dates');
    return;
  }

  try {
    const { data } = await axiosClient.get('/products/filter', {
      params: { start: startDate, end: endDate },
    });

    const doc = new jsPDF();
    doc.text('Liste des produits filtrés', 14, 10);

    // Préparation des lignes
    const body = data.map((prod: any) => [
      prod.name,
      prod.sku,
      prod.price,
      prod.unit,
      prod.category?.name || '',
      new Date(prod.createdAt).toLocaleDateString()
    ]);

    // Calcul du total des prix
    const totalPrice = data.reduce((sum: number, prod: any) => sum + Number(prod.price), 0);

    // Ajout d'une ligne de total
    body.push([
      { content: 'TOTAL', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: totalPrice.toFixed(2), styles: { fontStyle: 'bold' } },
      '', '', '', ''
    ]);

    // Construction du tableau
    autoTable(doc, {
      startY: 20,
      head: [['Nom', 'SKU', 'Prix', 'Unité', 'Catégorie', 'Date de création']],
      body,
    });

    doc.save('produits_filtres.pdf');
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
  }
};



  const handleDownloadPDF = async () => {
    const element = pdfRef.current;
    if (!element) return;

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('produits.pdf');
  };

  const handleExportExcel = () => {
    const exportData = filteredProducts.map((product) => {
      const category = categories.find((c) => c.id === product.categoryId);
      return {
        Nom: product.name,
        SKU: product.sku,
        Prix: `${product.price} €`,
        Catégorie: category?.name || '',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Produits');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'produits.xlsx');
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
        const row = params?.row;
        const category = categories.find((cat) => cat.id === row?.categoryId);
        return category?.name ?? '—';
      },
    },
  ];

  return (
    <Box p={3}>
      <Typography variant="h5" gutterBottom>
        Produits
      </Typography>

      <Box display="flex" gap={2} flexWrap="wrap" sx={{ mb: 2 }}>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Ajouter un produit
        </Button>

        <TextField
          label="Date début"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Date fin"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />

        <Button variant="outlined" color="primary" onClick={fetchAndDownloadFilteredProducts}>
          Filtrer par date
        </Button>

        <Button variant="outlined" color="secondary" onClick={handleDownloadPDF}>
          📄 Télécharger PDF
        </Button>
        <Button variant="outlined" color="success" onClick={handleExportExcel}>
          📊 Exporter Excel
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="Rechercher un produit..."
        variant="outlined"
        size="small"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 2 }}
      />

      <div ref={pdfRef}>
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
      </div>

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
          <TextField
            select
            label="Catégorie"
            name="categoryId"
            value={newProduct.categoryId}
            onChange={handleCategoryChange}
          >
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
