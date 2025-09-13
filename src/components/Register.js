import React, { useState } from "react";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Snackbar,
  Alert,
  InputLabel,
  Grid,
} from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import authService from "../services/authService";
export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const navigate = useNavigate();

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleRegister = async () => {
    if (!name || !email || !emailPassword || !newPassword || !confirmPassword) {
      showSnackbar("⚠️ All fields are required!", "warning");
      return;
    }

    if (newPassword !== confirmPassword) {
      showSnackbar("❌ Passwords do not match!", "error");
      return;
    }

    try {
      await authService.register({
        name,
        email,
        emailPassword,
        accountPassword: newPassword,
      });

      showSnackbar("✅ Registered successfully!");
      setName("");
      setEmail("");
      setEmailPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      console.error("❌ Error:", err);
      showSnackbar("❌ Registration failed!", "error");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Register
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <InputLabel>Full Name <span style={{ color: "red" }}>*</span></InputLabel>
          <TextField
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
            size="small"
          />

          <InputLabel>Email <span style={{ color: "red" }}>*</span></InputLabel>
          <TextField
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            required
            size="small"
          />

          <InputLabel>Email Password <span style={{ color: "red" }}>*</span></InputLabel>
          <TextField
            placeholder="Enter your email password"
            type="password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
            fullWidth
            required
            size="small"
          />

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <InputLabel>New Password <span style={{ color: "red" }}>*</span></InputLabel>
              <TextField
                placeholder="Enter new password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                fullWidth
                required
                size="small"
              />
            </Grid>
            <Grid item xs={6}>
              <InputLabel>Confirm Password <span style={{ color: "red" }}>*</span></InputLabel>
              <TextField
                placeholder="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                fullWidth
                required
                size="small"
              />
            </Grid>
          </Grid>

          <Box textAlign="center" mt={2}>
            <Button
              variant="contained"
              onClick={handleRegister}
              sx={{ textTransform: "none" }}
            >
              Register
            </Button>
          </Box>

          <Typography variant="body2" align="center" mt={1}>
            Already have an account?{" "}
            <Link to="/login" style={{ textDecoration: "none", color: "#1976d2" }}>
              Login
            </Link>
          </Typography>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
           variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
