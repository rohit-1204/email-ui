import React, { useState, useEffect } from "react";
import {
    Container,
    Paper,
    TextField,
    Button,
    Typography,
    Box,
    Grid,
    InputLabel,
    List,
    ListItem,
    ListItemText,
    Snackbar,
    Alert,
} from "@mui/material";
import { Lock, Email, AccountCircle, Subscriptions } from "@mui/icons-material";
import authService from "../services/authService"; // import your auth service

export default function Profile() {
    const token = localStorage.getItem("token");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const [tab, setTab] = useState(0); // 0 = Account Password, 1 = Email Password, 2 = Subscriptions
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [currentEmailPassword, setCurrentEmailPassword] = useState("");
    const [newEmailPassword, setNewEmailPassword] = useState("");
    const [confirmEmailPassword, setConfirmEmailPassword] = useState("");

    const [subscriptions, setSubscriptions] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

    const showSnackbar = (msg, severity = "success") => setSnackbar({ open: true, message: msg, severity });
    const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });

    // Fetch profile and subscriptions on mount
    useEffect(() => {
        if (!token) return;

        authService.getUser()
            .then(res => {
                setName(res.data.name);
                setEmail(res.data.email);
            })
            .catch(() => showSnackbar("Failed to fetch profile", "error"));

        authService.getSubscriptions?.()
            ?.then(res => setSubscriptions(res.data))
            ?.catch(() => showSnackbar("Failed to fetch subscriptions", "error"));
    }, [token]);

    const handleTabChange = (index) => {
        setTab(index);
        setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
        setCurrentEmailPassword(""); setNewEmailPassword(""); setConfirmEmailPassword("");
    };

    const handleAccountUpdate = async () => {
        if (!currentPassword || !newPassword || !confirmPassword)
            return showSnackbar("⚠️ Fill all fields", "warning");
        if (newPassword !== confirmPassword)
            return showSnackbar("❌ Passwords do not match", "error");
        if (newPassword.length < 8)
            return showSnackbar("❌ Password too short", "error");

        try {
            await authService.updateAccountPassword(token, { currentPassword, accountPassword: newPassword });
            showSnackbar("✅ Account Password Updated!");
            setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
        } catch {
            showSnackbar("❌ Update failed", "error");
        }
    };

    const handleEmailUpdate = async () => {
        if (!currentEmailPassword || !newEmailPassword || !confirmEmailPassword)
            return showSnackbar("⚠️ Fill all fields", "warning");
        if (newEmailPassword !== confirmEmailPassword)
            return showSnackbar("❌ Email Passwords do not match", "error");

        try {
            await authService.updateEmailPassword(token, { currentEmailPassword, emailPassword: newEmailPassword });
            showSnackbar("✅ Email Password Updated!");
            setCurrentEmailPassword(""); setNewEmailPassword(""); setConfirmEmailPassword("");
        } catch {
            showSnackbar("❌ Update failed", "error");
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 5, mb: 5 }}>
            <Paper elevation={4} sx={{ p: 4, backgroundColor: "#f7f9fc" }}>
                <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                    <AccountCircle sx={{ mr: 1, verticalAlign: 'middle' }} />
                    User Profile
                </Typography>

                {/* User Details */}
                <Box sx={{ mb: 4 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <InputLabel>Full Name <span style={{ color: "red" }}>*</span></InputLabel>
                            <TextField value={name} onChange={e => setName(e.target.value)} fullWidth size="small" />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel>Email </InputLabel>
                            <TextField value={email} fullWidth size="small" disabled />
                        </Grid>
                    </Grid>
                </Box>

                {/* Tabs */}
                <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                    <Button
                        variant={tab === 0 ? "contained" : "outlined"}
                        sx={{
                            textTransform: 'none',
                            backgroundColor: tab === 0 ? '#4caf50' : '#e0e0e0',
                            color: tab === 0 ? '#fff' : '#000'
                        }}
                        onClick={() => handleTabChange(0)}
                    >
                        Account Password
                    </Button>

                    <Button
                        variant={tab === 1 ? "contained" : "outlined"}
                        sx={{
                            textTransform: 'none',
                            backgroundColor: tab === 1 ? '#ff9800' : '#e0e0e0',
                            color: tab === 1 ? '#fff' : '#000'
                        }}
                        onClick={() => handleTabChange(1)}
                    >
                        Email Password
                    </Button>

                    <Button
                        variant={tab === 2 ? "contained" : "outlined"}
                        startIcon={<Subscriptions />}
                        sx={{
                            textTransform: 'none',
                            backgroundColor: tab === 2 ? '#9c27b0' : '#e0e0e0',
                            color: tab === 2 ? '#fff' : '#000'
                        }}
                        onClick={() => handleTabChange(2)}
                    >
                        Subscriptions
                    </Button>
                </Box>

                {/* Panels */}
                <Paper elevation={2} sx={{ p: 3, backgroundColor: "#fff" }}>
                    {tab === 0 && (
                        <Grid container spacing={2}>
                            <Grid item xs={12}><InputLabel>Current Password</InputLabel><TextField type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12}><InputLabel>New Password</InputLabel><TextField type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12}><InputLabel>Confirm Password</InputLabel><TextField type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12} textAlign="center">
                                <Button variant="contained" sx={{ textTransform: 'none', backgroundColor: '#4caf50' }} onClick={handleAccountUpdate}>Save Account Password</Button>
                            </Grid>
                        </Grid>
                    )}

                    {tab === 1 && (
                        <Grid container spacing={2}>
                            <Grid item xs={12}><InputLabel>Current Email Password</InputLabel><TextField type="password" value={currentEmailPassword} onChange={e => setCurrentEmailPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12}><InputLabel>New Email Password</InputLabel><TextField type="password" value={newEmailPassword} onChange={e => setNewEmailPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12}><InputLabel>Confirm Email Password</InputLabel><TextField type="password" value={confirmEmailPassword} onChange={e => setConfirmEmailPassword(e.target.value)} fullWidth size="small" /></Grid>
                            <Grid item xs={12} textAlign="center">
                                <Button variant="contained" sx={{ textTransform: 'none', backgroundColor: '#ff9800', color: '#fff' }} onClick={handleEmailUpdate}>Save Email Password</Button>
                            </Grid>
                        </Grid>
                    )}

                    {tab === 2 && (
                        <List>
                            {subscriptions.length === 0 ? (
                                <Typography>No active subscriptions.</Typography>
                            ) : (
                                subscriptions.map((sub, idx) => (
                                    <ListItem key={idx}>
                                        <ListItemText primary={sub.name} secondary={`Valid Until: ${sub.validUntil}`} />
                                    </ListItem>
                                ))
                            )}
                        </List>
                    )}
                </Paper>
            </Paper>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%" }} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Container>
    );
}
