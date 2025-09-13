import React, { useState } from "react";
import {
  TextField,
  Button,
  Stack,
  CircularProgress,
  Alert,
  Chip,
  Paper,
} from "@mui/material";
import axios from "axios";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

export default function SendEmailForm({ closeModel }) {
  const [emails, setEmails] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [team, setTeam] = useState(false); // ✅ state for checkbox

  const token = localStorage.getItem("token"); // get token

  // validate email
  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleAddEmail = (value) => {
    const email = value.trim();
    if (email && validateEmail(email) && !emails.includes(email)) {
      setEmails([...emails, email]);
    }
  };

  const handleDelete = (emailToDelete) => {
    setEmails(emails.filter((email) => email !== emailToDelete));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddEmail(inputValue);
      setInputValue("");
    }
  };

  const handleBlur = () => {
    if (inputValue) {
      handleAddEmail(inputValue);
      setInputValue("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setStatus({ type: "error", message: "Not authenticated!" });
      return;
    }

    if (emails.length === 0) {
      setStatus({ type: "error", message: "Please add at least one email." });
      return;
    }

    setLoading(true);
    setStatus(null);

    const formData = new FormData();
    emails.forEach((email) => formData.append("to", email));
    formData.append("subject", subject);
    formData.append("text", text);
    formData.append("team", team); // ✅ send checkbox value
    if (file) formData.append("file", file);

    try {
      const res = await axios.post("http://localhost:5000/send-email", formData, {
        headers: { 
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      if (closeModel) closeModel();
      setStatus({ type: "success", message: res.data.message });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form style={{ minWidth: "500px" }} onSubmit={handleSubmit}>
      <Stack spacing={1}>
        {/* Emails Input with Chips */}
        <Paper variant="outlined" sx={{ p: 1, minHeight: 56 }}>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {emails.map((email, index) => (
              <Chip
                key={index}
                label={email}
                onDelete={() => handleDelete(email)}
                color="primary"
              />
            ))}
            <TextField
              variant="standard"
              placeholder="Type email and press Enter"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              sx={{ minWidth: 200, flex: 1 }}
            />
          </Stack>
        </Paper>

        {/* ✅ Team Checkbox */}
        <FormControlLabel
          control={
            <Checkbox
              checked={team}
              onChange={(e) => setTeam(e.target.checked)}
              color="primary"
            />
          }
          label="Team"
        />

        {/* Subject */}
        <TextField
          label="Subject"
          fullWidth
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />

        {/* Message */}
        <TextField
          label="Message"
          fullWidth
          multiline
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />

        {/* File Upload */}
        <Button variant="contained" component="label">
          {file ? `Attached: ${file.name}` : "Attach File"}
          <input
            type="file"
            hidden
            onChange={(e) => setFile(e.target.files[0])}
          />
        </Button>

        {/* Submit */}
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? <CircularProgress size={24} /> : "Send Email"}
        </Button>

        {/* Status */}
        {status && <Alert severity={status.type}>{status.message}</Alert>}
      </Stack>
    </form>
  );
}
