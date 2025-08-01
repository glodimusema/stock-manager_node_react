import React, { useEffect, useState } from 'react';
import { Typography, List, ListItem, ListItemText } from '@mui/material';
import axiosClient from '../api/axiosClient';

interface CategoryCount {
  categoryName: string;
  productCount: number;
}

export default function Dashboard() {
  const [counts, setCounts] = useState<CategoryCount[]>([]);

  useEffect(() => {
    axiosClient.get<CategoryCount[]>('/dashboard/product-count-by-category')
      .then(res => setCounts(res.data))
      .catch(console.error);
  }, []);

  return (
    <div>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      <List>
        {counts.map(({ categoryName, productCount }) => (
          <ListItem key={categoryName}>
            <ListItemText primary={`${categoryName}: ${productCount} produit(s)`} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
