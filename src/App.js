import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Paper,
} from "@mui/material";
import EmailList from "./components/EmailList";
import Navbar from "./components/Navbar";
import Interviews from "./components/Interviews";
import Register from "./components/Register";
import Login from "./components/Login";
import Profile from "./components/Profile";
function About() {
  return (
    <Container sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          ℹ️ About
        </Typography>
        <Typography>
          This is a demo app for sending emails with attachments using Node.js,
          Nodemailer, and React.
        </Typography>
      </Paper>
    </Container>
  );
}

function Contact() {
  return (
    <Container sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          📞 Contact
        </Typography>
        <Typography>Email: support@example.com</Typography>
      </Paper>
    </Container>
  );
}

export default function App() {
  return (
    <Router>
      {/* Header */}
      <Navbar />

      {/* Pages */}
      <Routes>
        <Route
          path="/"
          element={
            <Login />
          }
        />
        <Route path="/about" element={<About />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/emails" element={<EmailList />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}
