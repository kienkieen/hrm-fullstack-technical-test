const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// LOG REQUEST
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ─── In-Memory Data Stores ─────────────────────────────────────────────────

let employees = [
  { id: 1,  name: "Alice Nguyen",  department: "Engineering", leaveBalance: 14 },
  { id: 2,  name: "Bob Tran",      department: "Marketing",   leaveBalance: 9 },
  { id: 3,  name: "Carol Le",      department: "HR",          leaveBalance: 12 },
  { id: 4,  name: "David Pham",    department: "Engineering", leaveBalance: 1 },
  { id: 5,  name: "Eva Hoang",     department: "Finance",     leaveBalance:  0 },
  { id: 6,  name: "Frank Nguyen",  department: "Sales",       leaveBalance: 15 },
  { id: 7,  name: "Grace Vu",      department: "Design",      leaveBalance: 20 },
  { id: 8,  name: "Henry Do",      department: "Engineering", leaveBalance:  5 },
  { id: 9,  name: "Iris Ly",       department: "Marketing",   leaveBalance: 11 },
  { id: 10, name: "James Truong",  department: "HR",          leaveBalance: 16 },
  { id: 11, name: "Karen Mai",     department: "Finance",     leaveBalance:  9 },
  { id: 12, name: "Leo Bui",       department: "Sales",       leaveBalance: 13 },
  { id: 13, name: "Mia Dang",      department: "Design",      leaveBalance:  7 },
];

let leaveRequests  = [];
let nextEmployeeId = 14;   // auto-increment, --> 14
let nextLeaveId    = 1;

// ─── Helper ────────────────────────────────────────────────────────────────

function calcDays(startDate, endDate) {
  const start = new Date(startDate);
  const end   = new Date(endDate);
  const diff  = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return diff;
}

// ─── Employee Endpoints ────────────────────────────────────────────────────

// GET /employees
app.get("/employees", (req, res) => {
  res.status(200).json(employees);
});

// POST /employees
app.post("/employees", (req, res) => {
  const { name, department, leaveBalance } = req.body;

  if (!name || !department || leaveBalance === undefined) {
    return res.status(400).json({ error: "Fields name, department, leaveBalance are required." });
  }

  if (typeof leaveBalance !== "number" || leaveBalance < 0) {
    return res.status(400).json({ error: "leaveBalance must be a non-negative number." });
  }

  const newEmployee = {
    id: nextEmployeeId++,
    name: String(name).trim(),
    department: String(department).trim(),
    leaveBalance: Number(leaveBalance),
  };

  employees.push(newEmployee);
  res.status(201).json(newEmployee);
});

// GET /employees/:id
app.get("/employees/:id", (req, res) => {
  const employee = employees.find((e) => e.id === parseInt(req.params.id));
  if (!employee) return res.status(404).json({ error: "Employee not found." });
  res.status(200).json(employee);
});

// DELETE /employees/:id
app.delete("/employees/:id", (req, res) => {
  const index = employees.findIndex((e) => e.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Employee not found." });

  const deleted = employees.splice(index, 1)[0];
  res.status(200).json({ message: "Employee deleted.", employee: deleted });
});

// ─── Leave Request Endpoints ───────────────────────────────────────────────

// POST /leave
app.post("/leave", (req, res) => {
  const { employeeId, startDate, endDate, reason } = req.body;

  if (!employeeId || !startDate || !endDate || !reason) {
    return res.status(400).json({ error: "Fields employeeId, startDate, endDate, reason are required." });
  }

  const employee = employees.find((e) => e.id === parseInt(employeeId));
  if (!employee) return res.status(404).json({ error: "Employee not found." });

  const start = new Date(startDate);
  const end   = new Date(endDate);

  if (isNaN(start) || isNaN(end)) {
    return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD." });
  }
  if (end < start) {
    return res.status(400).json({ error: "endDate must be on or after startDate." });
  }

  const daysRequested = calcDays(startDate, endDate);

  // Bonus: leaveBalance must not go below 0
  if (employee.leaveBalance < 1) {
    return res.status(400).json({
      error: `Insufficient leave balance. Employee has ${employee.leaveBalance} day(s) remaining.`,
    });
  }

  employee.leaveBalance -= 1;

  const newLeave = {
    id: nextLeaveId++,
    employeeId: employee.id,
    employeeName: employee.name,
    startDate,
    endDate,
    daysRequested,
    reason: String(reason).trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  leaveRequests.push(newLeave);
  res.status(201).json(newLeave);
});

// GET /leave
app.get("/leave", (req, res) => {
  res.status(200).json(leaveRequests);
});

// BONUS: PATCH /leave/:id/approve
app.patch("/leave/:id/approve", (req, res) => {
  const leave = leaveRequests.find((l) => l.id === parseInt(req.params.id));
  if (!leave) return res.status(404).json({ error: "Leave request not found." });

  if (leave.status === "approved") {
    return res.status(400).json({ error: "Leave request is already approved." });
  }

  leave.status = "approved";
  res.status(200).json({ message: "Leave request approved.", leave });
});

// ─── Start Server ──────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`HRM Labs API running at http://localhost:${PORT}`);
});