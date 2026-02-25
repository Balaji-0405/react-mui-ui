import {
  Box,
  Grid,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  Menu,
  Button,
  Pagination,
  Stack,
  FormControl,
  Chip,
  TableSortLabel,
  Drawer,
  Divider,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
  Tooltip
} from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Layout/header";
import DownloadIcon from "@mui/icons-material/Download";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

const SERVICE_NAMES = [
  "Email Service",
  "Payment Gateway",
  "User Authentication",
  "Order Processing",
  "Inventory Sync",
  "Fraud Detection",
  "Search Index",
  "Billing Ledger",
  "Reporting Pipeline",
  "Customer Profile"
];
const OWNERS = ["Platform Team", "Billing Team", "Security Team", "Commerce Team", "Data Team"];
const REGIONS = ["US-East", "US-West", "EU-Central", "AP-South"];
const STATUSES = ["open", "in-progress", "closed"];
const PRIORITIES = ["high", "medium", "low"];
const CATEGORIES = ["Core", "Payments", "Identity", "Operations", "Analytics"];
const FILTER_PRESETS = [
  { label: "All", search: "", status: "all", priority: "all" },
  { label: "Critical Open", search: "", status: "open", priority: "high" },
  { label: "In Progress", search: "", status: "in-progress", priority: "all" },
  { label: "Low Priority", search: "", status: "all", priority: "low" }
];

const SERVICE_DATA = Array.from({ length: 1000 }, (_, index) => {
  const id = index + 1;
  const name = `${SERVICE_NAMES[index % SERVICE_NAMES.length]} ${Math.floor(index / SERVICE_NAMES.length) + 1}`;
  const status = index < 420 ? STATUSES[0] : index < 710 ? STATUSES[1] : STATUSES[2];
  const priority = index < 150 ? PRIORITIES[0] : index < 575 ? PRIORITIES[1] : PRIORITIES[2];
  const completionAchieved = index < 860;
  const owner = OWNERS[index % OWNERS.length];
  const region = REGIONS[index % REGIONS.length];
  const category = CATEGORIES[index % CATEGORIES.length];
  const uptimeValue = (99.4 + ((index * 7) % 60) / 100).toFixed(2);
  const incidents = (index * 3) % 8;
  const day = String((index % 28) + 1).padStart(2, "0");
  const hour = String((index * 2) % 24).padStart(2, "0");
  const minute = String((index * 7) % 60).padStart(2, "0");

  return {
    id,
    name,
    status,
    priority,
    completionAchieved,
    owner,
    region,
    category,
    uptime: `${uptimeValue}%`,
    incidents,
    lastUpdated: `2026-02-${day} ${hour}:${minute}`,
    notes: `${owner} monitors ${name} in ${region}`
  };
});

function AnimatedCounter({ target, duration = 1200 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const end = Number(target);
    if (!end) {
      setCount(0);
      return;
    }
    let startTime = null;
    let rafId;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return <>{count}</>;
}

export default function Dashboard({ onLogout }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [statusInteracted, setStatusInteracted] = useState(false);
  const [priorityInteracted, setPriorityInteracted] = useState(false);
  const [filteredData, setFilteredData] = useState(SERVICE_DATA);
  const [applied, setApplied] = useState(true);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("lastUpdated");
  const [sortOrder, setSortOrder] = useState("desc");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [userRole, setUserRole] = useState("admin");
  const [selectedRow, setSelectedRow] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });
  const [exportAnchorEl, setExportAnchorEl] = useState(null);
  const [appliedFilters, setAppliedFilters] = useState({ search: "", status: "all", priority: "all" });
  const tableScrollRef = useRef(null);

  const totalServices = SERVICE_DATA.length;
  const openServices = SERVICE_DATA.filter((item) => item.status === "open").length;
  const highPriorityServices = SERVICE_DATA.filter((item) => item.priority === "high").length;
  const completedServices = SERVICE_DATA.filter((item) => item.completionAchieved).length;
  const completionRate = Math.round((completedServices / totalServices) * 100);

  const kpis = [
    { label: "Total Services", value: totalServices, sub: "System footprint", color: "primary.main", trend: 3.2 },
    { label: "Open Services", value: openServices, sub: "In active queue", color: "warning.main", trend: -1.5 },
    { label: "High Priority", value: highPriorityServices, sub: "Critical focus", color: "error.main", trend: -2.1 },
    { label: "Completion Rate", value: completionRate, sub: "Operational efficiency", color: "success.main", suffix: "%", trend: 1.8 }
  ];

  const statusDistribution = useMemo(() => {
    const open = SERVICE_DATA.filter((item) => item.status === "open").length;
    const inProgress = SERVICE_DATA.filter((item) => item.status === "in-progress").length;
    const closed = SERVICE_DATA.filter((item) => item.status === "closed").length;
    return [
      { label: "Open", value: open, color: "#f59e0b" },
      { label: "In Progress", value: inProgress, color: "#3b82f6" },
      { label: "Closed", value: closed, color: "#10b981" }
    ];
  }, []);
  const openPct = Math.round((openServices / totalServices) * 100);
  const inProgressPct = Math.round((statusDistribution[1].value / totalServices) * 100);
  const closedPct = Math.round((statusDistribution[2].value / totalServices) * 100);
  const averageUptime = useMemo(() => {
    const total = SERVICE_DATA.reduce((sum, item) => sum + parseFloat(item.uptime), 0);
    return (total / SERVICE_DATA.length).toFixed(2);
  }, []);
  const slaBreachCount = useMemo(
    () => SERVICE_DATA.filter((item) => parseFloat(item.uptime) < 99.8).length,
    []
  );
  const slaBreachPct = Math.round((slaBreachCount / totalServices) * 100);
  const slaRiskLabel = slaBreachPct >= 30 ? "High" : slaBreachPct >= 15 ? "Medium" : "Low";
  const slaRiskTrend = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) =>
        SERVICE_DATA.slice(i * 160, (i + 1) * 160).filter((item) => parseFloat(item.uptime) < 99.8).length
      ),
    []
  );
  const maxSlaRisk = Math.max(...slaRiskTrend, 1);
  const filteredStatusDistribution = useMemo(() => {
    const total = filteredData.length || 1;
    const open = filteredData.filter((item) => item.status === "open").length;
    const inProgress = filteredData.filter((item) => item.status === "in-progress").length;
    const closed = filteredData.filter((item) => item.status === "closed").length;
    return [
      { label: "Open", value: open, color: "#f59e0b", pct: Math.round((open / total) * 100) },
      { label: "In Progress", value: inProgress, color: "#3b82f6", pct: Math.round((inProgress / total) * 100) },
      { label: "Closed", value: closed, color: "#10b981", pct: Math.round((closed / total) * 100) }
    ];
  }, [filteredData]);
  const donutGradient = useMemo(() => {
    let pointer = 0;
    return filteredStatusDistribution
      .map((item) => {
        const start = pointer;
        const end = pointer + item.pct;
        pointer = end;
        return `${item.color} ${start}% ${end}%`;
      })
      .join(", ");
  }, [filteredStatusDistribution]);
  const filteredCompletionRate = useMemo(() => {
    if (!filteredData.length) return 0;
    const completed = filteredData.filter((item) => item.completionAchieved).length;
    return Math.round((completed / filteredData.length) * 100);
  }, [filteredData]);
  const appliedFilterSummary = useMemo(() => {
    const cleanSearch = appliedFilters.search.trim();
    const statusLabel = appliedFilters.status === "all" ? "All Status" : appliedFilters.status;
    const priorityLabel = appliedFilters.priority === "all" ? "All Priority" : appliedFilters.priority;
    const parts = [`Status: ${statusLabel}`, `Priority: ${priorityLabel}`];
    if (cleanSearch) parts.unshift(`Search: "${cleanSearch}"`);
    return parts.join(" | ");
  }, [appliedFilters]);

  const handleApply = () => {
    let data = [...SERVICE_DATA];
    if (search) {
      const term = search.toLowerCase();
      data = data.filter((item) =>
        item.name.toLowerCase().includes(term) ||
        item.owner.toLowerCase().includes(term) ||
        item.region.toLowerCase().includes(term)
      );
    }
    if (status && status !== "all") {
      data = data.filter((item) => item.status === status);
    }
    if (priority && priority !== "all") {
      data = data.filter((item) => item.priority === priority);
    }
    setFilteredData(data);
    setAppliedFilters({ search, status, priority });
    setApplied(true);
    setPage(1);
    setToast({ open: true, message: "Filters applied", severity: "success" });
  };

  const handleRefresh = () => {
    setSearch("");
    setStatus("all");
    setPriority("all");
    setStatusInteracted(false);
    setPriorityInteracted(false);
    setApplied(true);
    setFilteredData(SERVICE_DATA);
    setAppliedFilters({ search: "", status: "all", priority: "all" });
    setPage(1);
    setRowsPerPage(10);
    setToast({ open: true, message: "Filters cleared", severity: "info" });
  };

  const applyPreset = (preset) => {
    setSearch(preset.search);
    setStatus(preset.status);
    setPriority(preset.priority);
    setStatusInteracted(true);
    setPriorityInteracted(true);
    const data = SERVICE_DATA.filter((item) => {
      const matchesSearch = preset.search
        ? item.name.toLowerCase().includes(preset.search.toLowerCase()) ||
          item.owner.toLowerCase().includes(preset.search.toLowerCase()) ||
          item.region.toLowerCase().includes(preset.search.toLowerCase())
        : true;
      const matchesStatus = preset.status !== "all" ? item.status === preset.status : true;
      const matchesPriority = preset.priority !== "all" ? item.priority === preset.priority : true;
      return matchesSearch && matchesStatus && matchesPriority;
    });
    setFilteredData(data);
    setAppliedFilters({ search: preset.search, status: preset.status, priority: preset.priority });
    setApplied(true);
    setPage(1);
    setToast({ open: true, message: `${preset.label} preset applied`, severity: "success" });
  };

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setFilteredData((prev) => [...prev]);
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleSort = (field) => {
    const isAsc = sortBy === field && sortOrder === "asc";
    setSortOrder(isAsc ? "desc" : "asc");
    setSortBy(field);
  };

  const sortedData = useMemo(() => {
    const rows = [...filteredData];
    rows.sort((a, b) => {
      const left = a[sortBy];
      const right = b[sortBy];
      const leftValue = typeof left === "string" && left.endsWith("%") ? parseFloat(left) : left;
      const rightValue = typeof right === "string" && right.endsWith("%") ? parseFloat(right) : right;
      if (leftValue < rightValue) return sortOrder === "asc" ? -1 : 1;
      if (leftValue > rightValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [filteredData, sortBy, sortOrder]);

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = (format) => {
    const rows = applied ? sortedData : SERVICE_DATA;
    if (!rows.length) return;

    const mappedRows = rows.map((item) => ({
      serviceName: item.name,
      owner: item.owner,
      region: item.region,
      status: item.status,
      priority: item.priority,
      uptime: item.uptime,
      incidents: item.incidents,
      lastUpdated: item.lastUpdated
    }));

    if (format === "csv") {
      const header = ["Service Name", "Owner", "Region", "Status", "Priority", "Uptime", "Incidents", "Last Updated"];
      const body = rows.map((item) => [item.name, item.owner, item.region, item.status, item.priority, item.uptime, item.incidents, item.lastUpdated]);
      const csv = [header, ...body]
        .map((row) => row.map((cell) => `"${String(cell).replaceAll("\"", "\"\"")}"`).join(","))
        .join("\n");
      downloadFile(csv, "service-records.csv", "text/csv;charset=utf-8;");
    }

    if (format === "json") {
      downloadFile(JSON.stringify(mappedRows, null, 2), "service-records.json", "application/json;charset=utf-8;");
    }

    if (format === "txt") {
      const text = mappedRows
        .map((item) => `Service Name: ${item.serviceName} | Owner: ${item.owner} | Region: ${item.region} | Status: ${item.status} | Priority: ${item.priority} | Uptime: ${item.uptime} | Incidents: ${item.incidents} | Last Updated: ${item.lastUpdated}`)
        .join("\n");
      downloadFile(text, "service-records.txt", "text/plain;charset=utf-8;");
    }

    if (format === "xml") {
      const escapeXml = (value) =>
        String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll("\"", "&quot;")
          .replaceAll("'", "&apos;");
      const xmlRows = mappedRows
        .map((item, index) => `<record highlight="${index === 0 ? "true" : "false"}"><serviceName>${escapeXml(item.serviceName)}</serviceName><owner>${escapeXml(item.owner)}</owner><region>${escapeXml(item.region)}</region><status>${escapeXml(item.status)}</status><priority>${escapeXml(item.priority)}</priority><uptime>${escapeXml(item.uptime)}</uptime><incidents>${escapeXml(item.incidents)}</incidents><lastUpdated>${escapeXml(item.lastUpdated)}</lastUpdated></record>`)
        .join("");
      const xml = `<?xml version="1.0" encoding="UTF-8"?><serviceRecords>${xmlRows}</serviceRecords>`;
      downloadFile(xml, "service-records.xml", "application/xml;charset=utf-8;");
    }

    if (format === "xls") {
      const xlsContent = [
        "<table><thead><tr><th>Service Name</th><th>Owner</th><th>Region</th><th>Status</th><th>Priority</th><th>Uptime</th><th>Incidents</th><th>Last Updated</th></tr></thead><tbody>",
        ...rows.map((item, index) => `<tr style="${index === 0 ? "background:#dbeafe;" : ""}"><td>${item.name}</td><td>${item.owner}</td><td>${item.region}</td><td>${item.status}</td><td>${item.priority}</td><td>${item.uptime}</td><td>${item.incidents}</td><td>${item.lastUpdated}</td></tr>`),
        "</tbody></table>"
      ].join("");
      downloadFile(xlsContent, "service-records.xls", "application/vnd.ms-excel;charset=utf-8;");
    }

    if (format === "pdf") {
      const html = `
        <html>
          <head>
            <title>Service Records</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
              h2 { margin: 0 0 16px 0; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
              th { background: #f1f5f9; }
              tbody tr:first-child { background: #dbeafe; }
            </style>
          </head>
          <body>
            <h2>Service Records</h2>
            <table>
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>Owner</th>
                  <th>Region</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Uptime</th>
                  <th>Incidents</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((item) => `<tr><td>${item.name}</td><td>${item.owner}</td><td>${item.region}</td><td>${item.status}</td><td>${item.priority}</td><td>${item.uptime}</td><td>${item.incidents}</td><td>${item.lastUpdated}</td></tr>`)
                  .join("")}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const printWindow = window.open("", "_blank", "width=900,height=700");
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 200);
      }
    }

    setExportAnchorEl(null);
    setToast({ open: true, message: `Exported as ${format.toUpperCase()}`, severity: "success" });
  };

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const pagedData = sortedData.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const startItem = totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endItem = Math.min(page * rowsPerPage, totalItems);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#ecf2f9" }}>
      <Header onLogout={onLogout} />
      <Box sx={{ display: "flex", minHeight: "calc(100vh - 72px)" }}>
        {/* SIDEBAR */}
        <Box sx={{ width: 220, bgcolor: "#f6faff", color: "#334155", display: "flex", flexDirection: "column", borderRight: "1px solid #dbe7f3", boxShadow: "inset -1px 0 0 rgba(15, 23, 42, 0.03)" }}>
          <Box sx={{ px: 3, py: 3, borderBottom: "1px solid #dbe7f3", textAlign: "left" }}>
            <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.12em", color: "#5b708b" }}>CONTROL CENTER</Typography>
          </Box>
          <Box sx={{ px: 2, py: 2, display: "flex", flexDirection: "column", gap: 0.75 }}>
            {["Dashboard", "Services", "Operations", "Reports", "Settings"].map((item) => {
              const active = item === "Dashboard";
              return (
                <Box
                  key={item}
                  sx={{
                    px: 2,
                    py: 1.25,
                    borderRadius: 2,
                    fontSize: "0.9rem",
                    fontWeight: active ? 600 : 500,
                    letterSpacing: "0.01em",
                    cursor: "pointer",
                    border: "1px solid",
                    borderColor: active ? "#93c5fd" : "transparent",
                    bgcolor: active ? "#e3f0ff" : "transparent",
                    color: active ? "#1d4f91" : "#5b708b",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: active ? "#d5e8ff" : "#eef5fc",
                      color: active ? "#173f75" : "#334155",
                      borderColor: active ? "#60a5fa" : "#d0deed"
                    }
                  }}
                >
                  {item}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* MAIN CONTENT */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            bgcolor: "#ecf2f9",
            backgroundImage: "radial-gradient(circle at 15% 0%, #f7fbff 0%, #ecf2f9 48%, #e6edf6 100%)"
          }}
        >
          <Box sx={{ px: { xs: 2, md: 4, lg: 6 }, pt: 4, pb: 4, minWidth: 0 }}>
            <Stack spacing={4} sx={{ minWidth: 0 }}>
              {/* KPI SECTION */}
              <Box>
                <Typography sx={{ mb: 2, fontSize: "1rem", fontWeight: 600, color: "#334155" }}>Overview</Typography>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 4, bgcolor: "#ffffff", border: "1px solid #dbe7f3", boxShadow: "0 10px 24px rgba(15, 23, 42, 0.07)" }}>
                  <Grid container spacing={4} justifyContent="space-between">
                    {kpis.map((item, index) => (
                      <Grid item xs={12} sm={6} md={3} key={index} sx={{ display: "flex" }}>
                        <Paper
                          elevation={0}
                          sx={{
                            width: 150,
                            minHeight: 100,
                            borderRadius: 4,
                            border: "1px solid #e2e8f0",
                            borderTop: "4px solid",
                            borderTopColor: item.color,
                            background: "linear-gradient(180deg, #ffffff, #f8fafc)",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            alignItems: "center",
                            p: 3,
                            boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)",
                            "&:hover": { transform: "translateY(-4px)", boxShadow: "0 14px 24px rgba(15, 23, 42, 0.12)" }
                          }}
                        >
                          <Typography sx={{ fontSize: "0.7rem", fontWeight: 700 }}>{item.label}</Typography>
                          <Typography variant="h3" fontWeight={800} color={item.color}>
                            <AnimatedCounter target={item.value} />
                            {item.suffix && <span style={{ fontSize: "0.6em" }}>{item.suffix}</span>}
                          </Typography>
                          <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: item.trend >= 0 ? "#15803d" : "#b91c1c" }}>
                            {item.trend >= 0 ? "+" : ""}
                            {item.trend}% vs last week
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              </Box>

              {/* FILTER BAR */}
              <Box>
                <Typography sx={{ mb: 1.5, fontWeight: 600 }}>Filters</Typography>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, border: "1px solid #dbe7f3", boxShadow: "0 10px 24px rgba(15, 23, 42, 0.07)" }}>
                  <Stack spacing={2}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, flexWrap: "wrap" }}>
                      {FILTER_PRESETS.map((preset) => (
                        <Chip key={preset.label} label={preset.label} onClick={() => applyPreset(preset)} clickable color="primary" variant="outlined" />
                      ))}
                      <FormControl size="small" sx={{ minWidth: 130, ml: "auto" }}>
                        <Select value={userRole} onChange={(e) => setUserRole(e.target.value)}>
                          <MenuItem value="admin">Admin</MenuItem>
                          <MenuItem value="viewer">Viewer</MenuItem>
                        </Select>
                      </FormControl>
                      <FormControlLabel control={<Switch checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />} label="Auto Refresh" />
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <TextField size="small" label="Search Service" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ flex: 1.2, minWidth: 220 }} />
                    <FormControl size="small" sx={{ flex: 1, minWidth: 180 }}>
                      <Select
                        size="small"
                        value={status}
                        onChange={(e) => {
                          setStatus(e.target.value);
                          setStatusInteracted(true);
                        }}
                        displayEmpty
                        renderValue={(value) => {
                          if (value === "all") return statusInteracted ? "All Status" : "Status";
                          if (value === "in-progress") return "In Progress";
                          return value.charAt(0).toUpperCase() + value.slice(1);
                        }}
                        sx={{
                          "& .MuiSelect-select": {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            py: 1.1
                          },
                          "& .MuiSelect-icon": {
                            right: 10
                          }
                        }}
                      >
                        <MenuItem
                          value="all"
                          onClick={() => setStatusInteracted(true)}
                        >
                          All Status
                        </MenuItem>
                        <MenuItem value="open">Open</MenuItem>
                        <MenuItem value="in-progress">In Progress</MenuItem>
                        <MenuItem value="closed">Closed</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ flex: 1, minWidth: 180 }}>
                      <Select
                        size="small"
                        value={priority}
                        onChange={(e) => {
                          setPriority(e.target.value);
                          setPriorityInteracted(true);
                        }}
                        displayEmpty
                        renderValue={(value) => {
                          if (value === "all") return priorityInteracted ? "All Priority" : "Priority";
                          return value.charAt(0).toUpperCase() + value.slice(1);
                        }}
                        sx={{
                          "& .MuiSelect-select": {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            py: 1.1
                          },
                          "& .MuiSelect-icon": {
                            right: 10
                          }
                        }}
                      >
                        <MenuItem
                          value="all"
                          onClick={() => setPriorityInteracted(true)}
                        >
                          All Priority
                        </MenuItem>
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="low">Low</MenuItem>
                      </Select>
                    </FormControl>
                    <Button
                      variant="contained"
                      onClick={handleApply}
                      sx={{ px: 4, height: 40, fontWeight: 700, background: "linear-gradient(90deg, #134074 0%, #1d5c99 100%)", "&:hover": { background: "linear-gradient(90deg, #103762 0%, #184f84 100%)" } }}
                    >
                      APPLY
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleRefresh}
                      sx={{ px: 3, height: 40, fontWeight: 600, borderColor: "#cbd5e1", color: "#475569", "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" } }}
                    >
                      CLEAR
                    </Button>
                    </Box>
                  </Stack>
                </Paper>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: "1px solid #dbe7f3",
                  boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)",
                  background: "linear-gradient(180deg, #ffffff, #f9fcff)"
                }}
              >
                <Typography sx={{ fontWeight: 700, color: "#0f172a", mb: 0.6 }}>Applied Filter Analytics</Typography>
                <Typography sx={{ fontSize: "0.82rem", color: "#64748b", mb: 2 }}>{appliedFilterSummary}</Typography>
                <Grid container spacing={3} alignItems="center" justifyContent="center">
                  <Grid item xs={12} md={5}>
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 252,
                          height: 252,
                          borderRadius: "50%",
                          background: `conic-gradient(${donutGradient})`,
                          display: "grid",
                          placeItems: "center",
                          position: "relative",
                          border: "8px solid #eff6ff",
                          boxShadow: "0 14px 28px rgba(59, 130, 246, 0.2), inset 0 0 0 1px rgba(15, 23, 42, 0.05)"
                        }}
                      >
                        <Box
                          sx={{
                            width: 144,
                            height: 144,
                            borderRadius: "50%",
                            bgcolor: "#ffffff",
                            border: "1px solid #dbe7f3",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <Typography sx={{ fontSize: "1.7rem", fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>
                            {filteredData.length}
                          </Typography>
                          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b" }}>Matched</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={7}>
                    <Stack spacing={1.5} sx={{ maxWidth: 520, mx: "auto" }}>
                      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1 }}>
                        <Box sx={{ p: 1.1, borderRadius: 2, bgcolor: "#eff6ff", border: "1px solid #bfdbfe" }}>
                          <Typography sx={{ fontSize: "0.72rem", color: "#475569", fontWeight: 600 }}>Matched Records</Typography>
                          <Typography sx={{ fontSize: "1rem", color: "#1d4ed8", fontWeight: 700 }}>{filteredData.length}</Typography>
                        </Box>
                        <Box sx={{ p: 1.1, borderRadius: 2, bgcolor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
                          <Typography sx={{ fontSize: "0.72rem", color: "#475569", fontWeight: 600 }}>Completion (Filtered)</Typography>
                          <Typography sx={{ fontSize: "1rem", color: "#047857", fontWeight: 700 }}>{filteredCompletionRate}%</Typography>
                        </Box>
                      </Box>
                      <Typography sx={{ fontSize: "0.9rem", fontWeight: 700, color: "#334155", textAlign: "center" }}>Status Split</Typography>
                      {filteredStatusDistribution.map((item) => (
                        <Box key={item.label}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.4 }}>
                            <Typography sx={{ fontSize: "0.88rem", color: "#334155", fontWeight: 600 }}>{item.label}</Typography>
                            <Typography sx={{ fontSize: "0.88rem", color: "#0f172a", fontWeight: 700 }}>{item.value} ({item.pct}%)</Typography>
                          </Box>
                          <Box sx={{ height: 10, borderRadius: 10, bgcolor: "#e2e8f0", overflow: "hidden" }}>
                            <Box sx={{ width: `${item.pct}%`, height: "100%", bgcolor: item.color, borderRadius: 10 }} />
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </Grid>
                </Grid>
              </Paper>

              {/* TABLE SECTION */}
              <Box>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 4, overflow: "hidden", border: "1px solid #dbe7f3", boxShadow: "0 10px 24px rgba(15, 23, 42, 0.07)", maxWidth: "100%" }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                    <Typography sx={{ fontSize: "1rem", fontWeight: 600 }}>Service Records</Typography>
                    <Tooltip title={userRole === "viewer" ? "Viewer role cannot export" : "Export report"}>
                      <span>
                        <Button
                          variant="contained"
                          startIcon={<DownloadIcon />}
                          endIcon={<KeyboardArrowDownIcon />}
                          disabled={userRole === "viewer"}
                          onClick={(event) => setExportAnchorEl(event.currentTarget)}
                          sx={{ height: 36, px: 2.5, fontWeight: 700, background: "linear-gradient(90deg, #134074 0%, #1d5c99 100%)", "&:hover": { background: "linear-gradient(90deg, #103762 0%, #184f84 100%)" } }}
                        >
                          Export
                        </Button>
                      </span>
                    </Tooltip>
                    <Menu anchorEl={exportAnchorEl} open={Boolean(exportAnchorEl)} onClose={() => setExportAnchorEl(null)}>
                      <MenuItem onClick={() => handleExport("csv")}>CSV</MenuItem>
                      <MenuItem onClick={() => handleExport("pdf")}>PDF</MenuItem>
                      <MenuItem onClick={() => handleExport("xls")}>XLS</MenuItem>
                      <MenuItem onClick={() => handleExport("json")}>JSON</MenuItem>
                      <MenuItem onClick={() => handleExport("txt")}>TXT</MenuItem>
                      <MenuItem onClick={() => handleExport("xml")}>XML</MenuItem>
                    </Menu>
                  </Box>
                  {!applied && <Typography color="text.secondary">Use filters above to view and manage service-level operational records.</Typography>}
                  {applied && filteredData.length === 0 && <Typography color="text.secondary">No records found for selected filters.</Typography>}
                  {applied && filteredData.length > 0 && (
                    <Box
                      ref={tableScrollRef}
                      sx={{
                        width: "100%",
                        maxWidth: "100%",
                        minWidth: 0,
                        overflowX: "auto",
                        overflowY: "hidden",
                        border: "1px solid #dbe7f3",
                        borderRadius: 2
                      }}
                    >
                      <TableContainer sx={{ maxWidth: "100%", minWidth: 0, maxHeight: 460 }}>
                        <Table size="small" sx={{ minWidth: 1280 }} stickyHeader>
                          <TableHead sx={{ bgcolor: "#eaf2ff" }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "id"} direction={sortBy === "id" ? sortOrder : "asc"} onClick={() => handleSort("id")}>S.No</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "name"} direction={sortBy === "name" ? sortOrder : "asc"} onClick={() => handleSort("name")}>Service Name</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "owner"} direction={sortBy === "owner" ? sortOrder : "asc"} onClick={() => handleSort("owner")}>Owner</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "region"} direction={sortBy === "region" ? sortOrder : "asc"} onClick={() => handleSort("region")}>Region</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "status"} direction={sortBy === "status" ? sortOrder : "asc"} onClick={() => handleSort("status")}>Status</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "priority"} direction={sortBy === "priority" ? sortOrder : "asc"} onClick={() => handleSort("priority")}>Priority</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "uptime"} direction={sortBy === "uptime" ? sortOrder : "asc"} onClick={() => handleSort("uptime")}>Uptime</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "incidents"} direction={sortBy === "incidents" ? sortOrder : "asc"} onClick={() => handleSort("incidents")}>Incidents</TableSortLabel>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                                <TableSortLabel active={sortBy === "lastUpdated"} direction={sortBy === "lastUpdated" ? sortOrder : "asc"} onClick={() => handleSort("lastUpdated")}>Last Updated</TableSortLabel>
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {pagedData.map((item, index) => (
                              <TableRow
                                key={item.id}
                                hover
                                onClick={() => setSelectedRow(item)}
                                sx={{
                                  cursor: "pointer",
                                  "&:nth-of-type(odd)": { bgcolor: "#f8fbff" },
                                  "&:hover": { bgcolor: "#e0edff !important" }
                                }}
                              >
                                <TableCell>{(page - 1) * rowsPerPage + index + 1}</TableCell>
                                <TableCell>{item.name}</TableCell>
                                <TableCell>{item.owner}</TableCell>
                                <TableCell>{item.region}</TableCell>
                                <TableCell sx={{ textTransform: "capitalize" }}>{item.status}</TableCell>
                                <TableCell sx={{ textTransform: "capitalize" }}>{item.priority}</TableCell>
                                <TableCell>{item.uptime}</TableCell>
                                <TableCell>{item.incidents}</TableCell>
                                <TableCell>{item.lastUpdated}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  )}
                  {applied && filteredData.length > 0 && (
                    <Box sx={{ mt: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                      <Typography variant="body2" color="text.secondary">
                        Showing {startItem}-{endItem} of {totalItems}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Rows per page
                        </Typography>
                        <Select
                          size="small"
                          value={rowsPerPage}
                          onChange={(e) => {
                            setRowsPerPage(Number(e.target.value));
                            setPage(1);
                          }}
                          sx={{ minWidth: 84, height: 32 }}
                        >
                          <MenuItem value={10}>10</MenuItem>
                          <MenuItem value={25}>25</MenuItem>
                          <MenuItem value={50}>50</MenuItem>
                          <MenuItem value={100}>100</MenuItem>
                        </Select>
                      </Box>
                      <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(_, value) => setPage(value)}
                        color="primary"
                        shape="rounded"
                        siblingCount={1}
                        boundaryCount={1}
                      />
                    </Box>
                  )}
                </Paper>
              </Box>
            </Stack>
          </Box>
        </Box>
      </Box>

      <Drawer anchor="right" open={Boolean(selectedRow)} onClose={() => setSelectedRow(null)}>
        <Box sx={{ width: 360, p: 2.5 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Service Details</Typography>
          <Divider sx={{ mb: 2 }} />
          {selectedRow && (
            <Stack spacing={1.2}>
              <Typography><strong>Name:</strong> {selectedRow.name}</Typography>
              <Typography><strong>Owner:</strong> {selectedRow.owner}</Typography>
              <Typography><strong>Category:</strong> {selectedRow.category}</Typography>
              <Typography><strong>Region:</strong> {selectedRow.region}</Typography>
              <Typography><strong>Status:</strong> {selectedRow.status}</Typography>
              <Typography><strong>Priority:</strong> {selectedRow.priority}</Typography>
              <Typography><strong>Uptime:</strong> {selectedRow.uptime}</Typography>
              <Typography><strong>Incidents:</strong> {selectedRow.incidents}</Typography>
              <Typography><strong>Last Updated:</strong> {selectedRow.lastUpdated}</Typography>
              <Typography><strong>Notes:</strong> {selectedRow.notes}</Typography>
            </Stack>
          )}
        </Box>
      </Drawer>

      <Snackbar
        open={toast.open}
        autoHideDuration={2200}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
