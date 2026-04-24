require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const { getPool, sql } = require("./db");

const app  = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());


// ════════════════════════════════════════════════════════════════
//  LOCAL AI ENGINE
// ════════════════════════════════════════════════════════════════

const gradePoints = {
  "A+": 4.0, "A": 4.0, "A-": 3.7,
  "B+": 3.3, "B": 3.0, "B-": 2.7,
  "C+": 2.3, "C": 2.0, "D": 1.0, "F": 0.0
};

function calcSemesterGPA(courses) {
  const totalCredits = courses.reduce((s, c) => s + Number(c.credits), 0);
  const totalPoints  = courses.reduce((s, c) => s + (gradePoints[c.grade] || 0) * Number(c.credits), 0);
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";
}

function analyzeStudent(student) {
  const courses     = student.courses  || [];
  const projects    = student.projects || [];
  const semesterGPA = parseFloat(calcSemesterGPA(courses));
  const cumulativeGPA = parseFloat(student.gpa) || 0;

  const avgMarks      = courses.length ? courses.reduce((s, c) => s + Number(c.marks), 0) / courses.length : 0;
  const avgAttendance = courses.length ? courses.reduce((s, c) => s + Number(c.attendance), 0) / courses.length : 0;
  const atRiskCourses  = courses.filter(c => Number(c.marks) < 65);
  const failingCourses = courses.filter(c => Number(c.marks) < 50);
  const strongCourses  = courses.filter(c => Number(c.marks) >= 80);
  const lowAttendance  = courses.filter(c => Number(c.attendance) < 75);

  const gradedProjects  = projects.filter(p => p.status === "graded" && p.score !== null);
  const pendingProjects = projects.filter(p => p.status === "pending");
  const avgProjectScore = gradedProjects.length
    ? gradedProjects.reduce((s, p) => s + Number(p.score), 0) / gradedProjects.length
    : null;

  // GPA Forecast
  let gpaForecast;
  if (atRiskCourses.length === 0 && semesterGPA >= 3.5) {
    gpaForecast = `Strong performance! GPA likely to rise to ${(cumulativeGPA + 0.1).toFixed(2)} — keep this up.`;
  } else if (atRiskCourses.length === 0) {
    gpaForecast = `Stable performance. GPA expected to stay around ${cumulativeGPA.toFixed(2)}.`;
  } else if (atRiskCourses.length === 1) {
    gpaForecast = `GPA may drop by 0.1–0.2 points if ${atRiskCourses[0].course_name} is not improved soon.`;
  } else {
    gpaForecast = `GPA at serious risk of dropping below ${(cumulativeGPA - 0.3).toFixed(2)} — ${atRiskCourses.length} courses need urgent attention.`;
  }

  // Summary
  let summary;
  if (semesterGPA >= 3.5 && avgAttendance >= 85) {
    summary = `${student.name} is performing exceptionally well this semester with a GPA of ${semesterGPA} and an average attendance of ${avgAttendance.toFixed(0)}%. Strong scores across most subjects reflect consistent effort and dedication.`;
  } else if (semesterGPA >= 3.0) {
    summary = `${student.name} is doing well overall with a semester GPA of ${semesterGPA}. While there are strong performances in several courses, some areas need attention${atRiskCourses.length > 0 ? ` — particularly ${atRiskCourses.map(c => c.course_name).join(", ")}` : ""}. Focused improvement can push the GPA higher.`;
  } else if (semesterGPA >= 2.0) {
    summary = `${student.name} has a semester GPA of ${semesterGPA}, which is passing but below the optimal range. There are ${atRiskCourses.length} course(s) below 65% that require immediate focus.`;
  } else {
    summary = `${student.name}'s current semester GPA of ${semesterGPA} is critically low and requires immediate academic intervention. ${failingCourses.length} course(s) are at risk of failure.`;
  }

  // Strengths
  const strengths = [];
  if (strongCourses.length > 0) strengths.push(`Excellent performance in ${strongCourses.map(c => c.course_name).join(", ")} with scores above 80%.`);
  if (avgAttendance >= 85) strengths.push(`Outstanding attendance rate of ${avgAttendance.toFixed(0)}% — consistency in attending classes is a major advantage.`);
  else if (avgAttendance >= 75) strengths.push(`Decent attendance of ${avgAttendance.toFixed(0)}% across courses.`);
  if (avgProjectScore !== null && avgProjectScore >= 75) strengths.push(`Project work is strong with an average score of ${avgProjectScore.toFixed(0)}/100.`);
  if (semesterGPA >= cumulativeGPA) strengths.push(`This semester GPA (${semesterGPA}) is equal to or above cumulative GPA (${cumulativeGPA}) — showing a positive trend.`);
  if (strengths.length === 0) strengths.push("You are still enrolled and working through the semester — focus on small wins.");

  // Weaknesses
  const weaknesses = [];
  if (atRiskCourses.length > 0) weaknesses.push(`Below-passing marks in ${atRiskCourses.map(c => `${c.course_name} (${c.marks}%)`).join(", ")} — these need urgent attention.`);
  if (lowAttendance.length > 0) weaknesses.push(`Low attendance in ${lowAttendance.map(c => `${c.course_name} (${c.attendance}%)`).join(", ")} — missing classes directly impacts grades.`);
  if (avgProjectScore !== null && avgProjectScore < 70) weaknesses.push(`Project scores averaging ${avgProjectScore.toFixed(0)}/100 suggest practical application needs improvement.`);
  if (semesterGPA < cumulativeGPA) weaknesses.push(`This semester GPA (${semesterGPA}) is lower than cumulative GPA (${cumulativeGPA}) — performance is declining.`);
  if (weaknesses.length === 0) weaknesses.push("No critical weaknesses detected — focus on maintaining consistency.");

  // Action Plan
  const actionPlan = [];
  failingCourses.forEach(c => actionPlan.push({ priority: "high", action: `Immediately seek help for ${c.course_name} — visit professor's office hours or get a tutor.`, impact: `Bringing ${c.course_name} above 65% can prevent a failing grade.` }));
  atRiskCourses.filter(c => Number(c.marks) >= 50).forEach(c => actionPlan.push({ priority: "high", action: `Dedicate 2–3 extra study hours per week to ${c.course_name}.`, impact: `A 10–15% improvement can shift your grade from D to C or higher.` }));
  lowAttendance.forEach(c => actionPlan.push({ priority: "medium", action: `Improve attendance in ${c.course_name} immediately.`, impact: `Attendance below 75% may bar you from exams.` }));
  if (pendingProjects.length > 0) actionPlan.push({ priority: "medium", action: `Complete pending projects: ${pendingProjects.map(p => p.project_name).join(", ")}.`, impact: "Missing projects heavily impact final course grades." });
  strongCourses.forEach(c => actionPlan.push({ priority: "low", action: `Maintain performance in ${c.course_name} — review notes weekly.`, impact: `Keeping ${c.course_name} above 80% protects your GPA.` }));
  if (actionPlan.length === 0) actionPlan.push({ priority: "low", action: "Continue your current study routine and review all subjects weekly.", impact: "Consistency leads to GPA growth." });

  // Study Tips
  const studyTips = [];
  if (atRiskCourses.length > 0) {
    studyTips.push(`Use the Pomodoro technique for ${atRiskCourses[0].course_name} — 25 min study + 5 min break.`);
    studyTips.push(`For ${atRiskCourses[0].course_name}, practice past exam papers and identify question patterns.`);
  }
  if (lowAttendance.length > 0) studyTips.push(`For missed lectures in ${lowAttendance[0].course_name}, get notes from classmates and watch YouTube tutorials.`);
  studyTips.push("Create a weekly study timetable allocating more time to low-scoring subjects.");
  studyTips.push("Form a study group with 3–4 classmates — teaching concepts to others helps master them.");

  // Exam Advice
  let examAdvice = "";
  if (failingCourses.length > 0) {
    examAdvice = `Your most urgent priority is ${failingCourses.map(c => c.course_name).join(" and ")}. Focus 60% of exam prep on highest-weighted topics. Solve at least 3 past papers under timed conditions.`;
  } else if (atRiskCourses.length > 0) {
    examAdvice = `Focus exam preparation on ${atRiskCourses.map(c => c.course_name).join(", ")}. Start revision 2–3 weeks before exams. For strong subjects like ${strongCourses.map(c => c.course_name).join(", ")}, a quick review 3–4 days before is enough.`;
  } else {
    examAdvice = `Your grades are in a good position. Start revision 2 weeks in advance. Practice past papers for every course and ensure you understand concepts rather than memorizing them.`;
  }

  // Motivational Message
  let motivationalMessage = "";
  if (semesterGPA >= 3.5) {
    motivationalMessage = `You are absolutely crushing it, ${student.name.split(" ")[0]}! Your dedication is clearly paying off. Keep this momentum — you are on track for an outstanding semester!`;
  } else if (semesterGPA >= 3.0) {
    motivationalMessage = `Great work, ${student.name.split(" ")[0]}! You have a solid foundation. A little more focus on weaker areas and you could push into the A range. You've got this!`;
  } else if (semesterGPA >= 2.0) {
    motivationalMessage = `${student.name.split(" ")[0]}, the semester is not over yet — there is still time to turn things around. Every exam is another opportunity. Stay consistent and don't give up!`;
  } else {
    motivationalMessage = `${student.name.split(" ")[0]}, this semester has been tough, but checking your progress means you care. Reach out to your advisor, get support, and focus on one step at a time. You can do this.`;
  }

  return {
    summary, gpaForecast, semesterGPA,
    riskCourses: atRiskCourses.map(c => c.course_name),
    strengths:   strengths.slice(0, 3),
    weaknesses:  weaknesses.slice(0, 3),
    actionPlan:  actionPlan.slice(0, 6),
    studyTips:   studyTips.slice(0, 4),
    examAdvice,  motivationalMessage
  };
}


// ════════════════════════════════════════════════════════════════
//  API ROUTES
// ════════════════════════════════════════════════════════════════

// ─── LOGIN ────────────────────────────────────────────────────
app.post("/api/login", async (req, res) => {
  const { roll_no, password } = req.body;
  console.log("🔑 Login attempt — roll_no:", roll_no);

  if (!roll_no || !password)
    return res.status(400).json({ error: "Roll number and password are required" });

  try {
    const pool   = await getPool();
    const result = await pool.request()
      .input("roll_no",  sql.VarChar, roll_no)
      .input("password", sql.VarChar, password)
      .query("SELECT * FROM students WHERE roll_no = @roll_no AND password = @password");

    console.log("📊 Rows returned:", result.recordset.length);

    if (result.recordset.length === 0)
      return res.status(401).json({ error: "Invalid roll number or password" });

    const student = result.recordset[0];
    delete student.password;
    res.json({ success: true, student });

  } catch (err) {
    console.error("❌ LOGIN ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ─── GET STUDENT FULL DATA ─────────────────────────────────────
app.get("/api/student/:id", async (req, res) => {
  console.log("👤 Fetching student id:", req.params.id);
  try {
    const pool = await getPool();

    const studentResult = await pool.request()
      .input("id", sql.VarChar, req.params.id)
      .query("SELECT * FROM students WHERE id = @id");

    if (studentResult.recordset.length === 0)
      return res.status(404).json({ error: "Student not found" });

    const coursesResult = await pool.request()
      .input("id", sql.VarChar, req.params.id)
      .query("SELECT * FROM courses WHERE student_id = @id");

    const projectsResult = await pool.request()
      .input("id", sql.VarChar, req.params.id)
      .query("SELECT * FROM projects WHERE student_id = @id");

    const announcementsResult = await pool.request()
      .query("SELECT TOP 5 * FROM announcements ORDER BY date DESC");

    const student = studentResult.recordset[0];
    delete student.password;

    console.log("✅ Student loaded:", student.name);

    res.json({
      ...student,
      courses:       coursesResult.recordset,
      projects:      projectsResult.recordset,
      announcements: announcementsResult.recordset,
    });
  } catch (err) {
    console.error("❌ STUDENT FETCH ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ─── GET ALL STUDENTS ──────────────────────────────────────────
app.get("/api/students", async (req, res) => {
  try {
    const pool   = await getPool();
    const result = await pool.request()
      .query("SELECT id, roll_no, name, program, year, gpa FROM students");
    res.json(result.recordset);
  } catch (err) {
    console.error("❌ STUDENTS ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ─── AI ANALYSIS  (local engine) ──────────────────────────────
app.get("/api/ai/analyze/:studentId", async (req, res) => {
  console.log("🤖 AI analysis for student:", req.params.studentId);
  try {
    const pool = await getPool();

    const studentResult = await pool.request()
      .input("id", sql.VarChar, req.params.studentId)
      .query("SELECT * FROM students WHERE id = @id");

    if (studentResult.recordset.length === 0)
      return res.status(404).json({ error: "Student not found" });

    const coursesResult = await pool.request()
      .input("id", sql.VarChar, req.params.studentId)
      .query("SELECT * FROM courses WHERE student_id = @id");

    const projectsResult = await pool.request()
      .input("id", sql.VarChar, req.params.studentId)
      .query("SELECT * FROM projects WHERE student_id = @id");

    const student = {
      ...studentResult.recordset[0],
      courses:  coursesResult.recordset,
      projects: projectsResult.recordset,
    };

    const analysis = analyzeStudent(student);
    console.log("✅ AI analysis complete for:", student.name);
    res.json({ success: true, analysis });

  } catch (err) {
    console.error("❌ AI ANALYSIS ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ─── HEALTH CHECK ─────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server running", timestamp: new Date() });
});


// ─── START ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Server running at http://localhost:${PORT}`);
  console.log(`🧠  AI engine: Local (no API key needed)`);
  console.log(`📡  POST /api/login`);
  console.log(`📡  GET  /api/student/:id`);
  console.log(`📡  GET  /api/ai/analyze/:studentId`);
});


// ════════════════════════════════════════════════════════════════
//  ADMIN ROUTES  —  /api/admin/*
// ════════════════════════════════════════════════════════════════

// ─── GET ALL STUDENTS (admin) ─────────────────────────────────
app.get("/api/admin/students", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM students");
    result.recordset.forEach(s => delete s.password);
    res.json(result.recordset);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── ADD STUDENT ──────────────────────────────────────────────
app.post("/api/admin/students", async (req, res) => {
  const { id, roll_no, name, email, password, program, year, gpa, cumulative_gpa } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",             sql.VarChar,      id)
      .input("roll_no",        sql.VarChar,      roll_no)
      .input("name",           sql.VarChar,      name)
      .input("email",          sql.VarChar,      email)
      .input("password",       sql.VarChar,      password)
      .input("program",        sql.VarChar,      program)
      .input("year",           sql.Int,          year)
      .input("gpa",            sql.Decimal(3,2), gpa || 0)
      .input("cumulative_gpa", sql.Decimal(3,2), cumulative_gpa || 0)
      .query("INSERT INTO students (id,roll_no,name,email,password,program,year,gpa,cumulative_gpa) VALUES (@id,@roll_no,@name,@email,@password,@program,@year,@gpa,@cumulative_gpa)");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── UPDATE STUDENT ───────────────────────────────────────────
app.put("/api/admin/students/:id", async (req, res) => {
  const { roll_no, name, email, program, year, gpa, cumulative_gpa } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",             sql.VarChar,      req.params.id)
      .input("roll_no",        sql.VarChar,      roll_no)
      .input("name",           sql.VarChar,      name)
      .input("email",          sql.VarChar,      email)
      .input("program",        sql.VarChar,      program)
      .input("year",           sql.Int,          year)
      .input("gpa",            sql.Decimal(3,2), gpa)
      .input("cumulative_gpa", sql.Decimal(3,2), cumulative_gpa)
      .query("UPDATE students SET roll_no=@roll_no, name=@name, email=@email, program=@program, year=@year, gpa=@gpa, cumulative_gpa=@cumulative_gpa WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── DELETE STUDENT ───────────────────────────────────────────
app.delete("/api/admin/students/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.VarChar, req.params.id)
      .query("DELETE FROM students WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── GET ALL COURSES (admin) ──────────────────────────────────
app.get("/api/admin/courses", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM courses ORDER BY student_id");
    res.json(result.recordset);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── ADD COURSE ───────────────────────────────────────────────
app.post("/api/admin/courses", async (req, res) => {
  const { student_id, course_code, course_name, marks, grade, credits, attendance } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("student_id",  sql.VarChar, student_id)
      .input("course_code", sql.VarChar, course_code)
      .input("course_name", sql.VarChar, course_name)
      .input("marks",       sql.Int,     marks || 0)
      .input("grade",       sql.VarChar, grade || 'F')
      .input("credits",     sql.Int,     credits || 3)
      .input("attendance",  sql.Int,     attendance || 0)
      .query("INSERT INTO courses (student_id,course_code,course_name,marks,grade,credits,attendance) VALUES (@student_id,@course_code,@course_name,@marks,@grade,@credits,@attendance)");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── UPDATE COURSE ────────────────────────────────────────────
app.put("/api/admin/courses/:id", async (req, res) => {
  const { marks, grade, credits, attendance } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",         sql.Int,     req.params.id)
      .input("marks",      sql.Int,     marks)
      .input("grade",      sql.VarChar, grade)
      .input("credits",    sql.Int,     credits)
      .input("attendance", sql.Int,     attendance)
      .query("UPDATE courses SET marks=@marks, grade=@grade, credits=@credits, attendance=@attendance WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── DELETE COURSE ────────────────────────────────────────────
app.delete("/api/admin/courses/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM courses WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── GET ALL PROJECTS (admin) ─────────────────────────────────
app.get("/api/admin/projects", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM projects ORDER BY student_id");
    res.json(result.recordset);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── ADD PROJECT ──────────────────────────────────────────────
app.post("/api/admin/projects", async (req, res) => {
  const { student_id, course_code, project_name, score, max_score, status, feedback, submitted_date } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("student_id",     sql.VarChar, student_id)
      .input("course_code",    sql.VarChar, course_code)
      .input("project_name",   sql.VarChar, project_name)
      .input("score",          sql.Int,     score ?? null)
      .input("max_score",      sql.Int,     max_score || 100)
      .input("status",         sql.VarChar, status || 'pending')
      .input("feedback",       sql.Text,    feedback || null)
      .input("submitted_date", sql.Date,    submitted_date)
      .query("INSERT INTO projects (student_id,course_code,project_name,score,max_score,status,feedback,submitted_date) VALUES (@student_id,@course_code,@project_name,@score,@max_score,@status,@feedback,@submitted_date)");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── UPDATE PROJECT ───────────────────────────────────────────
app.put("/api/admin/projects/:id", async (req, res) => {
  const { project_name, score, max_score, status, feedback } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",           sql.Int,     req.params.id)
      .input("project_name", sql.VarChar, project_name)
      .input("score",        sql.Int,     score ?? null)
      .input("max_score",    sql.Int,     max_score)
      .input("status",       sql.VarChar, status)
      .input("feedback",     sql.Text,    feedback || null)
      .query("UPDATE projects SET project_name=@project_name, score=@score, max_score=@max_score, status=@status, feedback=@feedback WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── DELETE PROJECT ───────────────────────────────────────────
app.delete("/api/admin/projects/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM projects WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── GET ALL ANNOUNCEMENTS (admin) ────────────────────────────
app.get("/api/admin/announcements", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM announcements ORDER BY date DESC");
    res.json(result.recordset);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── ADD ANNOUNCEMENT ─────────────────────────────────────────
app.post("/api/admin/announcements", async (req, res) => {
  const { title, date, priority } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("title",    sql.VarChar, title)
      .input("date",     sql.Date,    date)
      .input("priority", sql.VarChar, priority || 'low')
      .query("INSERT INTO announcements (title,date,priority) VALUES (@title,@date,@priority)");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// ─── DELETE ANNOUNCEMENT ──────────────────────────────────────
app.delete("/api/admin/announcements/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM announcements WHERE id=@id");
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});