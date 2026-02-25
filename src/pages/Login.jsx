import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  Divider
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import GoogleIcon from "@mui/icons-material/Google";
import FacebookIcon from "@mui/icons-material/Facebook";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import { useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import HomeIcon from "@mui/icons-material/Home";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import GoogleLogo from "../assets/G.svg";
import { useNavigate } from "react-router-dom";

export default function Login({ onLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  return (
  <Box
    sx={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e0ecff, #f7faff)"
    }}
  >
    {/* ===== TOP BAR (LIKE 1st IMAGE) ===== */}
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: "transparent",
        color: "#1f2937"
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        {/* LEFT TITLE */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <HomeIcon color="primary" />
          <Typography fontWeight={600}>
            Admin Dashboard
          </Typography>
        </Box>

        {/* RIGHT ICONS */}
        <Box sx={{ display: "flex", gap: 2 }}>
          <SettingsOutlinedIcon />
          <NotificationsNoneIcon />
          <AccountCircleOutlinedIcon />
        </Box>
      </Toolbar>
    </AppBar>

    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e0ecff, #f7faff)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mt: -8
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: 420,
          p: 4,
          borderRadius: 4,
          textAlign: "center"
        }}
      >
        {/* Title */}
        <Typography variant="h5" fontWeight={700} mb={3}>
          Login Page
        </Typography>

        {/* Email */}
        <TextField
          fullWidth
          label="Email"
          margin="dense"
        />

        {/* Password */}
        <TextField
          fullWidth
          label="Password"
          type={showPassword ? "text" : "password"}
          margin="dense"
          InputProps={{
            endAdornment: (
              <IconButton onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            )
          }}
        />

        {/* Remember + Forgot */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 0.5
          }}
        >
          <FormControlLabel
            control={<Checkbox />}
            label="Remember Me"
          />
          <Typography
            variant="body2"
            color="primary"
            sx={{ cursor: "pointer" }}
          >
            Forgot Password?
          </Typography>
        </Box>

        {/* Login Button */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          sx={{
            mt: 3,
            py: 1,
            borderRadius: 2,
            background: "linear-gradient(90deg, #2563eb, #1e40af)"
          }}
          onClick={() => {
  onLogin();               // sets isLoggedIn + localStorage
  navigate("/dashboard"); // ⬅️ THIS sends user to dashboard
}}
        >
          Log In
        </Button>

       

        {/* Sign Up */}
        <Typography variant="body2" 
        mt={2}
        color="text.secondary"
        >
           Access provided by system administrator

        </Typography>
      </Paper>
    </Box>
    </Box>
  );

}
