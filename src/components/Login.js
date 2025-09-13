import React, { useState } from "react";
import {
  Container, Paper, TextField, Button, Typography, Box, Snackbar, Alert, InputLabel
} from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import authService from "../services/authService";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  const showSnackbar = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleLogin = async () => {
    if (!email || !password) {
      showSnackbar("⚠️ All fields are required!", "warning");
      return;
    }

    try {
      await authService.login({ email, accountPassword: password }).then((res) => {
        localStorage.setItem("token", res.data.token);
      });
      showSnackbar("✅ Login successful");
      setTimeout(() => navigate("/emails"), 1000);
    } catch (err) {
      showSnackbar(err.response?.data?.error || "❌ Login failed", "error");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" align="center" gutterBottom>Login</Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <InputLabel>Email <span style={{ color: "red" }}>*</span></InputLabel>
          <TextField
            size="small" placeholder="Enter your email" value={email}
            onChange={(e) => setEmail(e.target.value)} fullWidth
          />

          <InputLabel>Account Password <span style={{ color: "red" }}>*</span></InputLabel>
          <TextField
            size="small" placeholder="Enter your password" type="password"
            value={password} onChange={(e) => setPassword(e.target.value)} fullWidth
          />

          <Box textAlign="center">
            <Button variant="contained" onClick={handleLogin} sx={{ textTransform: "none" }}>
              Login
            </Button>
          </Box>

          <Typography variant="body2" align="center">
            Don't have an account?{" "}
            <Link to="/register" style={{ textDecoration: "none", color: "#1976d2" }}>Register</Link>
          </Typography>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open} autoHideDuration={2000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
