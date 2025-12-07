const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 4000;

// Where we'll persist data
const DATA_FILE = path.join(__dirname, "data.json");

// Default data if file is missing or broken
const DEFAULT_DATA = {
  meta: {
    heroTitle: "ABC Public School",
    heroSubtitle:
      "From foundational learning to holistic development, we nurture students to become confident, compassionate and capable citizens.",
    aboutText:
      "ABC Public School blends strong academic foundations with co-curricular exposure, so every child can discover their unique strengths and passions in a safe, supportive environment.",
    stats: { students: 800, staff: 35, years: 25 },
  },
  staff: [
    { id: 1, name: "Mr. Rakesh Sharma", designation: "Principal" },
    { id: 2, name: "Mrs. Neha Verma", designation: "Math Teacher" },
    { id: 3, name: "Mr. Amit Singh", designation: "Science Teacher" },
    { id: 4, name: "Ms. Priya Rao", designation: "English Teacher" },
    { id: 5, name: "Mr. Anil Kumar", designation: "Sports Teacher" },
  ],
  gallery: [
    {
      id: 1,
      title: "Annual Day",
      img: "https://via.placeholder.com/360x220?text=Annual+Day",
    },
    {
      id: 2,
      title: "Science Fair",
      img: "https://via.placeholder.com/360x220?text=Science+Fair",
    },
    {
      id: 3,
      title: "Sports Meet",
      img: "https://via.placeholder.com/360x220?text=Sports+Meet",
    },
  ],
  announcements: [
    {
      id: 1,
      title: "Summer Vacation",
      body: "School will remain closed from 1st May to 15th June.",
      for_role: "all",
    },
    {
      id: 2,
      title: "PTM for Class 10",
      body: "Parent-Teacher meeting on 10th April.",
      for_role: "parent",
    },
    {
      id: 3,
      title: "Unit Test 1",
      body: "Unit Test 1 starts from 5th July.",
      for_role: "student",
    },
  ],
  documents: [
    {
      id: 1,
      title: "Maths Book Class 10",
      category: "book",
      class: "10",
      file: "maths-10.pdf",
    },
    {
      id: 2,
      title: "Science Paper 2023",
      category: "paper",
      class: "10",
      file: "science-paper-2023.pdf",
    },
    {
      id: 3,
      title: "Holiday List 2025",
      category: "holiday_list",
      class: "",
      file: "holiday-list-2025.pdf",
    },
  ],
  students: [
    {
      id: 1,
      name: "Rahul Mehta",
      class: "10",
      section: "A",
      roll: "10A-15",
    },
  ],
  parents: [
    {
      id: 1,
      name: "Mr. Mehta",
      childStudentId: 1,
    },
  ],
  // Accounts: student + parent logins
  accounts: [
    {
      id: 1,
      username: "student1",
      password: "student123",
      role: "student",
      linkedId: 1, // student.id
    },
    {
      id: 2,
      username: "parent1",
      password: "parent123",
      role: "parent",
      linkedId: 1, // parent.id
    },
  ],
};

// ADMIN credentials (fixed)
const ADMIN_USER = { username: "admin", password: "admin123", role: "admin" };

app.use(cors());
app.use(express.json());

// Serve frontend from /public folder
app.use(express.static(path.join(__dirname, "public")));

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
      return DEFAULT_DATA;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_DATA, ...parsed };
  } catch (err) {
    console.error("Error reading data.json, using defaults:", err);
    return DEFAULT_DATA;
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// In-memory cache
let SITE_DATA = loadData();

// GET full site data
app.get("/api/data", (req, res) => {
  res.json(SITE_DATA);
});

// POST full site data (admin will send updated object)
app.post("/api/data", (req, res) => {
  const newData = req.body;
  if (!newData || typeof newData !== "object") {
    return res.status(400).json({ success: false, message: "Invalid data" });
  }
  SITE_DATA = newData;
  saveData(SITE_DATA);
  res.json({ success: true });
});

// Login endpoint
app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Username and password required" });
  }

  // Admin fixed
  if (
    username === ADMIN_USER.username &&
    password === ADMIN_USER.password
  ) {
    return res.json({
      success: true,
      user: {
        role: "admin",
        username: ADMIN_USER.username,
        linkedId: null,
      },
    });
  }

  // Check dynamic accounts (student/parent)
  const acc = SITE_DATA.accounts.find(
    (a) => a.username === username && a.password === password
  );
  if (!acc) {
    return res.json({ success: false, message: "Invalid credentials" });
  }

  return res.json({
    success: true,
    user: {
      role: acc.role,
      username: acc.username,
      linkedId: acc.linkedId, // studentId or parentId
    },
  });
});

// Fallback: send index.html for any unknown route (SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
