import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const NavBar = () => {
  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          CertiBlock
        </Typography>
        <Button color="inherit" component={Link} to="/">
          Home
        </Button>
        <Button color="inherit" component={Link} to="/issue">
          Issue
        </Button>
        <Button color="inherit" component={Link} to="/verify">
          Verify
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;