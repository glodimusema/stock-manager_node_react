import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Typography, Button } from '@mui/material';

export default function NotFound() {
  return (
    <Container sx={{ mt: 8, textAlign: 'center' }}>
      <Typography variant="h3" gutterBottom>
        404 - Page non trouvée
      </Typography>
      <Typography variant="body1" sx={{ mb: 3 }}>
        Oups, la page que vous cherchez n'existe pas.
      </Typography>
      <Button variant="contained" color="primary" component={Link} to="/login">
        Retour à la page de connexion
      </Button>
    </Container>
  );
}
