import React, { useEffect, useState } from "react";
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Toolbar, Typography, MenuItem, Select, InputLabel,
  FormControl, Snackbar, Alert, IconButton, Breadcrumbs, Link
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import HomeIcon from "@mui/icons-material/Home";
import dayjs from "dayjs";
import interviewService from "../services/interviewService";

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [filteredInterviews, setFilteredInterviews] = useState([]);
  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [scheduleDate, setScheduleDate] = useState(dayjs());
  const [status, setStatus] = useState("Schedule");
  const [deleteId, setDeleteId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    fetchInterviews();
  }, []);

  // Fetch interviews
  const fetchInterviews = async () => {
    try {
      const res = await interviewService.getAll();
      setInterviews(res.data);
      setFilteredInterviews(res.data);
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to load interviews", "error");
    }
  };

  // Filter search
  useEffect(() => {
    const result = interviews.filter(
      i => i.name?.toLowerCase().includes(search.toLowerCase()) ||
           new Date(i.schedule_date).toLocaleString().includes(search)
    );
    setFilteredInterviews(result);
  }, [search, interviews]);

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  // Save / Update
  const handleSave = async () => {
    if (!name || !scheduleDate) return showSnackbar("Enter name and date", "warning");

    const data = {
      name,
      schedule_date: scheduleDate.format("YYYY-MM-DD HH:mm:ss"),
      status,
    };

    try {
      if (editingId) {
        await interviewService.update(editingId, data);
        showSnackbar("Interview updated");
      } else {
        await interviewService.create(data);
        showSnackbar("Interview scheduled");
      }
      fetchInterviews();
      handleCloseDialog();
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to save interview", "error");
    }
  };

  // Delete
  const handleDelete = async () => {
    try {
      await interviewService.remove(deleteId);
      fetchInterviews();
      setDeleteId(null);
      showSnackbar("Interview deleted");
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to delete interview", "error");
    }
  };

  const handleEdit = (interview) => {
    setEditingId(interview.id);
    setName(interview.name);
    setScheduleDate(dayjs(interview.schedule_date));
    setStatus(interview.status);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingId(null);
    setName("");
    setScheduleDate(dayjs());
    setStatus("Schedule");
  };

  return (
    <Box p={3}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <Link underline="hover" color="inherit" href="/">
          <HomeIcon fontSize="small" sx={{ mr: 0.5 }} /> Home
        </Link>
        <Typography color="text.primary">Interviews</Typography>
      </Breadcrumbs>

      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h5">📅 Interviews</Typography>
        <IconButton color="primary" onClick={() => setOpen(true)} sx={{ bgcolor: "#e3f2fd" }}>
          <AddIcon />
        </IconButton>
      </Toolbar>

      <Box mb={2} display="flex" alignItems="center" gap={1}>
        <SearchIcon />
        <TextField size="small" label="Search" variant="outlined" value={search} onChange={e => setSearch(e.target.value)} />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>ID</b></TableCell>
              <TableCell><b>Name</b></TableCell>
              <TableCell><b>Schedule Date</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Action</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInterviews.length > 0 ? filteredInterviews.map(i => (
              <TableRow key={i.id}>
                <TableCell>{i.id}</TableCell>
                <TableCell>{i.name}</TableCell>
                <TableCell>{new Date(i.schedule_date).toLocaleString()}</TableCell>
                <TableCell>{i.status}</TableCell>
                <TableCell>
                  <Button color="primary" onClick={() => handleEdit(i)}><EditIcon /></Button>
                  <Button color="error" onClick={() => setDeleteId(i.id)}><DeleteIcon /></Button>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={5} align="center">No interviews found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onClose={handleCloseDialog}>
        <DialogTitle>{editingId ? "Edit Interview" : "Schedule New Interview"}</DialogTitle>
        <DialogContent sx={{ display:"flex", flexDirection:"column", gap:2, mt:1 }}>
          <TextField label="Candidate Name" value={name} onChange={e => setName(e.target.value)} fullWidth />
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker label="Schedule Date & Time" value={scheduleDate} onChange={setScheduleDate} />
          </LocalizationProvider>
          {editingId && (
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={status} onChange={e => setStatus(e.target.value)}>
                <MenuItem value="Schedule">Schedule</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">{editingId ? "Update" : "Save"}</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><Typography>Are you sure you want to delete this interview?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical:"bottom", horizontal:"right" }}>
        <Alert severity={snackbar.severity} sx={{ width:"100%" }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default Interviews;
