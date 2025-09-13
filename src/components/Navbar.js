import React, { useState, useEffect } from "react";
import {
  AppBar, Toolbar, Typography, Button, IconButton,
  Drawer, List, ListItem, ListItemText, Box,
  Avatar, Menu, MenuItem
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Link, useNavigate, useLocation } from "react-router-dom";
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import authService from "../services/authService";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Fetch user info
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (token) {
      authService.getUser()
        .then(res => setUser(res.data))
        .catch(() => {
          setUser(null);
          setIsLoggedIn(false);
          authService.logout();
          navigate("/login");
        });

      if(location.pathname === "/") navigate("/emails");
    } else {
      setUser(null);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setUser(null);
    navigate("/login");
  };

  const toggleDrawer = (state) => () => setOpen(state);
  const handleProfileClick = (e) => setAnchorEl(e.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const navLinks = isLoggedIn
    ? [{ label: "About", path: "/about" }, { label: "Interviews", path: "/interviews" }, { label: "Emails", path: "/emails" }]
    : [{ label: "About", path: "/about" }, { label: "Login", path: "/login" }, { label: "Register", path: "/register" }];

  return (
    <>
      <AppBar position="static" sx={{ bgcolor: "#f8f9fa", color: "#333" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold", color: "#1976d2" }}>
            <MarkEmailUnreadIcon/>
          </Typography>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}>
            {navLinks.map(item => (
              <Button key={item.label} component={Link} to={item.path} sx={{ mx:1, color:"#1976d2", textTransform:"none" }}>
                {item.label}
              </Button>
            ))}

            {isLoggedIn && user && (
              <>
                <IconButton onClick={handleProfileClick} sx={{ ml:2 }}>
                  <Avatar sx={{ bgcolor: "#1976d2" }}>
                    {user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                  </Avatar>
                </IconButton>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleProfileClose}>
                  <MenuItem>
                    <Box>
                      <Typography variant="subtitle1">{user.name}</Typography>
                      <Typography variant="body2" color="textSecondary">{user.email}</Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem onClick={() => {handleProfileClose(); navigate("/profile")}}>Profile</MenuItem>
                  <MenuItem onClick={() => {handleProfileClose(); handleLogout()}}>Logout</MenuItem>
                </Menu>
              </>
            )}
          </Box>

          {/* Mobile Menu */}
          <IconButton edge="end" sx={{ display:{ xs:"block", md:"none" }, color:"#1976d2" }} onClick={toggleDrawer(true)}>
            <MenuIcon/>
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={open} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 220 }} role="presentation" onClick={toggleDrawer(false)}>
          <List>
            {navLinks.map(item => (
              <ListItem button key={item.label} component={Link} to={item.path}>
                <ListItemText primary={item.label}/>
              </ListItem>
            ))}
            {isLoggedIn && user && (
              <>
                <ListItem><ListItemText primary={`Name: ${user.name}`} /></ListItem>
                <ListItem><ListItemText primary={`Email: ${user.email}`} /></ListItem>
                <ListItem button onClick={() => navigate("/profile")}><ListItemText primary="Profile"/></ListItem>
                <ListItem button onClick={handleLogout}><ListItemText primary="Logout"/></ListItem>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
