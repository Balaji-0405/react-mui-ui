import { Box, Typography, TextField, Avatar, Button, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LogoutIcon from "@mui/icons-material/Logout";

export default function Header({ onLogout }) {
  return (
    <Box
      sx={{
        height: 72,
        px: { xs: 2, md: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#1e3a8a",
        borderBottom: "1px solid rgba(255,255,255,0.18)",
        boxShadow: "0 10px 24px rgba(11, 37, 69, 0.28)"
      }}
    >
      <Box sx={{ minWidth: { xs: "auto", md: 220 } }}>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f8fafc", letterSpacing: "0.01em" }}>
          Service Operations
        </Typography>
      </Box>

      <Box sx={{ flex: 1, maxWidth: 520, mx: { xs: 1.5, md: 3 }, display: { xs: "none", sm: "block" } }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#cbd5e1", fontSize: 18 }} />
              </InputAdornment>
            ),
            sx: {
              bgcolor: "rgba(255,255,255,0.14)",
              borderRadius: 2,
              "& fieldset": { borderColor: "rgba(255,255,255,0.22)" },
              "& input": { py: 1, fontSize: "0.9rem", color: "#ffffff" },
              "& input::placeholder": { color: "#dbeafe", opacity: 1 },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.22)" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.35)" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#ffffff" }
            }
          }}
        />
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: "rgba(255,255,255,0.22)", color: "#ffffff", fontWeight: 700, fontSize: "0.83rem" }}>
          JD
        </Avatar>

        <Button
          variant="text"
          size="small"
          startIcon={<LogoutIcon />}
          onClick={onLogout}
          sx={{
            color: "#f8fafc",
            fontSize: "0.77rem",
            fontWeight: 600,
            px: 1.2,
            py: 0.6,
            borderRadius: 2,
            textTransform: "none",
            "&:hover": {
              bgcolor: "rgba(255,255,255,0.14)",
              color: "#ffffff"
            }
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}
