import React, { useEffect, useState } from "react";
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination,
  Button, Typography, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Breadcrumbs, TextField, Chip, CircularProgress, Snackbar, Alert, IconButton, Tooltip
} from "@mui/material";
import { CheckCircle, Cancel, Add, Delete } from "@mui/icons-material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import SendEmailForm from "./SendEmailForm";
import emailService from "../services/emailService";

const EmailList = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const showSnackbar = (message, severity = "success") => setSnackbar({ open: true, message, severity });

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const res = await emailService.fetchEmails();
      setEmails(res.data);
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to load emails", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const handleOpenDialog = (id) => {
    setDeleteId(id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setDeleteId(null);
    setOpenDialog(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await emailService.deleteEmail(deleteId);
      setEmails((prev) => prev.filter((e) => e.id !== deleteId));
      showSnackbar("Email deleted successfully", "success");
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to delete email", "error");
    } finally {
      handleCloseDialog();
    }
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredEmails = emails.filter(
    (email) =>
      email.subject.toLowerCase().includes(search.toLowerCase()) ||
      JSON.parse(email.recipients).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const closeModel = () => {
    setOpenAddModal(false);
    fetchEmails(); // refresh after sending
  };

  return (
    <Paper sx={{ p: 2 }}>
      {/* Breadcrumbs + Search + Add */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Breadcrumbs aria-label="breadcrumb" separator={<NavigateNextIcon fontSize="small" />}>
          <Typography color="text.primary" fontWeight="bold">Sent Emails</Typography>
        </Breadcrumbs>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <TextField
            size="small"
            variant="outlined"
            placeholder="Search emails..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <IconButton color="primary" onClick={() => setOpenAddModal(true)} sx={{ bgcolor: "#e3f2fd" }}>
            <Add />
          </IconButton>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>Loading emails...</Typography>
        </div>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 2 }}>
            <Table>
              <TableHead sx={{ bgcolor: "#f1f5f9" }}>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Recipients</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Body Text</TableCell>
                  <TableCell>Attachment</TableCell>
                  <TableCell>Sent At</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEmails.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: "gray" }}>
                      No emails found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEmails.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((email) => (
                    <TableRow key={email.id}>
                      <TableCell>{email.id}</TableCell>
                      <TableCell>
                        {JSON.parse(email.recipients).map((r, i) => (
                          <Chip key={i} label={r} size="small" color={email.status === "failed" ? "error" : "success"} variant="outlined" sx={{ mr: 0.5, mb: 0.5 }} />
                        ))}
                      </TableCell>
                      <TableCell>{email.subject}</TableCell>
                      <TableCell>{email.body_text || "-"}</TableCell>
                      <TableCell>
                        {email.attachment_name ? (
                          <a href={`http://localhost:5000/emails/${email.id}/attachment`} target="_blank" rel="noopener noreferrer">
                            {email.attachment_name}
                          </a>
                        ) : ("-")}
                      </TableCell>
                      <TableCell>{new Date(email.created_at).toLocaleString()}</TableCell>
                      <TableCell>
                        <Tooltip title={email.status !== "sent" ? email.error_message : ""}>
                          <Chip label={email.status} color={email.status === "sent" ? "success" : "error"} size="small" icon={email.status === "sent" ? <CheckCircle fontSize="small" /> : <Cancel fontSize="small" />} />
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Delete sx={{ cursor: "pointer" }} color="error" onClick={() => handleOpenDialog(email.id)} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filteredEmails.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </>
      )}

      {/* Delete Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Delete Email</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this email? This action cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Add Email Modal */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>Send New Email</DialogTitle>
        <DialogContent>
          <SendEmailForm closeModel={closeModel} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Paper>
  );
};

export default EmailList;
