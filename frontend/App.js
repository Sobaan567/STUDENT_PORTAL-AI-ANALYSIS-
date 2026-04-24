import React, { useState, useEffect } from "react";
import "./App.css";
import Login from "./Login";

const API = "http://localhost:5000/api";

const gradeColor = {
  "A+": "#00e5a0", "A": "#00e5a0", "A-": "#4ade80",
  "B+": "#86efac", "B": "#fbbf24", "B-": "#f59e0b",
  "C+": "#fb923c", "C": "#f87171", "D": "#ef4444", "F": "#dc2626"
};

// ════════════════════════════════════════════════════════════════
//  SIDEBAR
// ════════════════════════════════════════════════════════════════
function Sidebar({ active, setActive, student, onLogout }) {
  const nav = [
    { id: "dashboard", icon: "⊞", label: "Dashboard"     },
    { id: "grades",    icon: "◈", label: "Grades & Marks" },
    { id: "projects",  icon: "◉", label: "Projects"       },
    { id: "ai",        icon: "✦", label: "AI Advisor"     },
  ];

  return React.createElement("aside", { className: "sidebar" },

    React.createElement("div", { className: "sidebar-logo" },
      React.createElement("div", { className: "logo-sub" }, "ACADEMIC"),
      React.createElement("div", { className: "logo-title" },
        "NEXUS",
        React.createElement("span", { className: "logo-dot" }, ".")
      )
    ),

    React.createElement("div", { className: "sidebar-student" },
      React.createElement("div", { className: "avatar" },
        student?.name?.split(" ").map(function(n) { return n[0]; }).join("").slice(0, 2) || "S"
      ),
      React.createElement("div", { className: "student-name" }, student?.name || "Student"),
      React.createElement("div", { className: "student-meta" },
        (student?.program || "") + " · Y" + (student?.year || "")
      ),
      React.createElement("div", { className: "student-roll" }, student?.roll_no || "")
    ),

    React.createElement("nav", { className: "sidebar-nav" },
      nav.map(function(item) {
        return React.createElement("button", {
          key:       item.id,
          onClick:   function() { setActive(item.id); },
          className: "nav-btn " + (active === item.id ? "nav-active" : "")
        },
          React.createElement("span", { className: "nav-icon" }, item.icon),
          item.label
        );
      })
    ),

    React.createElement("button", {
      className: "logout-btn",
      onClick:   onLogout
    },
      React.createElement("span", null, "⎋ "),
      React.createElement("span", null, "Logout")
    ),

    React.createElement("div", { className: "sidebar-footer" },
      "ID: " + (student?.id || "") + " · TERM 2025"
    )
  );
}

// ════════════════════════════════════════════════════════════════
//  STAT CARD
// ════════════════════════════════════════════════════════════════
function StatCard({ label, value, sub, accent }) {
  return React.createElement("div", {
    className: "stat-card",
    style: { "--accent": accent }
  },
    React.createElement("div", { className: "stat-label" }, label),
    React.createElement("div", { className: "stat-value" }, String(value)),
    sub ? React.createElement("div", { className: "stat-sub" }, sub) : null
  );
}

// ════════════════════════════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════════════════════════════
function Dashboard({ student }) {
  if (!student) {
    return React.createElement("div", { className: "loading" }, "Loading...");
  }

  var courses       = student.courses       || [];
  var projects      = student.projects      || [];
  var announcements = student.announcements || [];

  var avgMark = courses.length
    ? (courses.reduce(function(s, c) { return s + Number(c.marks); }, 0) / courses.length).toFixed(1)
    : "0.0";

  var atRisk  = courses.filter(function(c) { return Number(c.marks) < 65; }).length;
  var pending = projects.filter(function(p) { return p.status === "pending"; }).length;

  return React.createElement("div", { className: "page" },

    React.createElement("div", { className: "page-header" },
      React.createElement("h1", { className: "page-title" },
        "Welcome back, " + student.name.split(" ")[0] + " \uD83D\uDC4B"
      ),
      React.createElement("p", { className: "page-sub" },
        "Here's your academic snapshot for this term."
      )
    ),

    React.createElement("div", { className: "stat-grid" },
      React.createElement(StatCard, {
        label:  "SEMESTER GPA",
        value:  student.gpa,
        sub:    "Current GPA",
        accent: "#7c5cf6"
      }),
      React.createElement(StatCard, {
        label:  "AVG SCORE",
        value:  avgMark + "%",
        sub:    courses.length + " courses",
        accent: "#5cf6c8"
      }),
      React.createElement(StatCard, {
        label:  "AT-RISK COURSES",
        value:  atRisk,
        sub:    "Below 65%",
        accent: atRisk > 0 ? "#ef4444" : "#5cf6c8"
      }),
      React.createElement(StatCard, {
        label:  "PENDING PROJECTS",
        value:  pending,
        sub:    "Awaiting grades",
        accent: "#fbbf24"
      })
    ),

    React.createElement("div", { className: "card mb-20" },
      React.createElement("h2", { className: "card-title" }, "Course Performance"),
      courses.length === 0
        ? React.createElement("div", { className: "loading" }, "No courses found.")
        : courses.map(function(c) {
            return React.createElement("div", { key: c.course_code, className: "course-row" },
              React.createElement("div", { className: "course-top" },
                React.createElement("span", { className: "course-name" }, c.course_name),
                React.createElement("div", { className: "course-right" },
                  React.createElement("span", { className: "course-att" }, "Att: " + c.attendance + "%"),
                  React.createElement("span", {
                    className: "course-grade",
                    style: { color: gradeColor[c.grade] || "#e8e8ff" }
                  }, c.grade),
                  React.createElement("span", { className: "course-marks" }, c.marks + "/100")
                )
              ),
              React.createElement("div", { className: "bar-track" },
                React.createElement("div", {
                  className: "bar-fill",
                  style: {
                    width: Number(c.marks) + "%",
                    background: Number(c.marks) >= 80 ? "#5cf6c8"
                              : Number(c.marks) >= 65 ? "#fbbf24"
                              : "#ef4444"
                  }
                })
              )
            );
          })
    ),

    React.createElement("div", { className: "card" },
      React.createElement("h2", { className: "card-title" }, "Announcements"),
      announcements.length === 0
        ? React.createElement("div", { className: "loading" }, "No announcements.")
        : announcements.map(function(a) {
            return React.createElement("div", { key: a.id, className: "ann-row" },
              React.createElement("div", { className: "ann-dot dot-" + a.priority }),
              React.createElement("div", null,
                React.createElement("div", { className: "ann-title" }, a.title),
                React.createElement("div", { className: "ann-date" },
                  String(a.date).slice(0, 10)
                )
              )
            );
          })
    )
  );
}

// ════════════════════════════════════════════════════════════════
//  GRADES
// ════════════════════════════════════════════════════════════════
function Grades({ student }) {
  if (!student) {
    return React.createElement("div", { className: "loading" }, "Loading...");
  }

  var courses      = student.courses || [];
  var totalCredits = courses.reduce(function(s, c) { return s + Number(c.credits); }, 0);

  return React.createElement("div", { className: "page" },

    React.createElement("div", { className: "page-header" },
      React.createElement("h1", { className: "page-title" }, "Grades & Marks"),
      React.createElement("p",  { className: "page-sub"   },
        "Detailed breakdown of your academic performance."
      )
    ),

    React.createElement("div", { className: "card mb-20 table-wrap" },
      React.createElement("table", { className: "marks-table" },
        React.createElement("thead", null,
          React.createElement("tr", null,
            ["Course","Code","Marks","Grade","Credits","Attendance","Status"].map(function(h) {
              return React.createElement("th", { key: h }, h);
            })
          )
        ),
        React.createElement("tbody", null,
          courses.map(function(c, i) {
            return React.createElement("tr", {
              key:       c.course_code,
              className: i % 2 !== 0 ? "row-alt" : ""
            },
              React.createElement("td", { className: "td-main" }, c.course_name),
              React.createElement("td", { className: "td-mono" }, c.course_code),
              React.createElement("td", null,
                React.createElement("div", { className: "marks-cell" },
                  React.createElement("div", { className: "mini-track" },
                    React.createElement("div", {
                      className: "mini-fill",
                      style: {
                        width: Number(c.marks) + "%",
                        background: Number(c.marks) >= 80 ? "#5cf6c8"
                                  : Number(c.marks) >= 65 ? "#fbbf24"
                                  : "#ef4444"
                      }
                    })
                  ),
                  React.createElement("span", { className: "td-mono" }, c.marks)
                )
              ),
              React.createElement("td", null,
                React.createElement("span", {
                  className: "grade-badge",
                  style: { color: gradeColor[c.grade] || "#e8e8ff" }
                }, c.grade)
              ),
              React.createElement("td", { className: "td-sub" }, c.credits + " cr"),
              React.createElement("td", null,
                React.createElement("span", {
                  className: "td-mono",
                  style: { color: Number(c.attendance) < 75 ? "#ef4444" : "#5cf6c8" }
                }, c.attendance + "%")
              ),
              React.createElement("td", null,
                React.createElement("span", {
                  className: "status-pill " + (
                    Number(c.marks) >= 80 ? "s-excellent" :
                    Number(c.marks) >= 65 ? "s-pass" : "s-risk"
                  )
                },
                  Number(c.marks) >= 80 ? "Excellent" :
                  Number(c.marks) >= 65 ? "Pass" : "At Risk"
                )
              )
            );
          })
        )
      )
    ),

    React.createElement("div", { className: "card card-purple-border" },
      React.createElement("h2", { className: "card-title purple-text" }, "GPA Breakdown"),
      React.createElement("div", { className: "gpa-grid" },
        React.createElement("div", null,
          React.createElement("div", { className: "gpa-label" }, "SEMESTER GPA"),
          React.createElement("div", { className: "gpa-value" }, String(student.gpa))
        ),
        React.createElement("div", null,
          React.createElement("div", { className: "gpa-label" }, "CUMULATIVE GPA"),
          React.createElement("div", { className: "gpa-value" }, String(student.cumulative_gpa || student.gpa))
        ),
        React.createElement("div", null,
          React.createElement("div", { className: "gpa-label" }, "TOTAL CREDITS"),
          React.createElement("div", { className: "gpa-value" }, String(totalCredits))
        )
      )
    )
  );
}

// ════════════════════════════════════════════════════════════════
//  PROJECTS
// ════════════════════════════════════════════════════════════════
function Projects({ student }) {
  if (!student) {
    return React.createElement("div", { className: "loading" }, "Loading...");
  }

  var projects = student.projects || [];

  return React.createElement("div", { className: "page" },

    React.createElement("div", { className: "page-header" },
      React.createElement("h1", { className: "page-title" }, "Projects"),
      React.createElement("p",  { className: "page-sub"   },
        "Track your project submissions and feedback."
      )
    ),

    projects.length === 0
      ? React.createElement("div", { className: "card" },
          React.createElement("div", { className: "loading" }, "No projects found.")
        )
      : React.createElement("div", { className: "project-list" },
          projects.map(function(p) {
            return React.createElement("div", {
              key:       p.id,
              className: "project-card " + (p.status === "pending" ? "proj-pending" : "proj-graded")
            },
              React.createElement("div", { className: "proj-top-bar" }),

              React.createElement("div", { className: "proj-header" },
                React.createElement("div", null,
                  React.createElement("div", { className: "proj-name" }, p.project_name),
                  React.createElement("div", { className: "proj-meta" },
                    p.course_code + " · Submitted " + String(p.submitted_date).slice(0, 10)
                  )
                ),
                React.createElement("div", { className: "proj-score-block" },
                  p.status === "graded"
                    ? React.createElement(React.Fragment, null,
                        React.createElement("div", {
                          className: "proj-score",
                          style: {
                            color: Number(p.score) >= 80 ? "#5cf6c8"
                                 : Number(p.score) >= 65 ? "#fbbf24"
                                 : "#ef4444"
                          }
                        }, String(p.score)),
                        React.createElement("div", { className: "proj-max" }, "/ " + p.max_score)
                      )
                    : React.createElement("span", { className: "pill-pending" }, "PENDING")
                )
              ),

              p.feedback
                ? React.createElement("div", { className: "proj-feedback" },
                    React.createElement("div", { className: "feedback-label" }, "INSTRUCTOR FEEDBACK"),
                    React.createElement("div", { className: "feedback-text"  }, p.feedback)
                  )
                : null,

              p.status === "graded"
                ? React.createElement("div", { className: "bar-track mt-10" },
                    React.createElement("div", {
                      className: "bar-fill",
                      style: {
                        width: Number(p.score) + "%",
                        background: Number(p.score) >= 80 ? "#5cf6c8"
                                  : Number(p.score) >= 65 ? "#fbbf24"
                                  : "#ef4444"
                      }
                    })
                  )
                : null
            );
          })
        )
  );
}

// ════════════════════════════════════════════════════════════════
//  AI ADVISOR
// ════════════════════════════════════════════════════════════════
function AIAdvisor({ studentId }) {
  var stateAnalysis = useState(null);
  var analysis      = stateAnalysis[0];
  var setAnalysis   = stateAnalysis[1];

  var stateLoading  = useState(false);
  var loading       = stateLoading[0];
  var setLoading    = stateLoading[1];

  var stateError    = useState(null);
  var error         = stateError[0];
  var setError      = stateError[1];

  function runAnalysis() {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    fetch(API + "/ai/analyze/" + studentId)
      .then(function(res) {
        if (!res.ok) throw new Error("Server error " + res.status);
        return res.json();
      })
      .then(function(data) {
        if (!data.analysis) throw new Error("No analysis returned");
        setAnalysis(data.analysis);
        setLoading(false);
      })
      .catch(function(e) {
        setError(e.message);
        setLoading(false);
      });
  }

  return React.createElement("div", { className: "page" },

    React.createElement("div", { className: "page-header" },
      React.createElement("h1", { className: "page-title" }, "\u2736 AI Academic Advisor"),
      React.createElement("p",  { className: "page-sub"   },
        "Built-in AI engine \u00B7 No external API \u00B7 100% runs on your server."
      )
    ),

    !analysis && !loading
      ? React.createElement("div", { className: "card card-purple-border mb-20" },
          React.createElement("h2", { className: "card-title purple-text" }, "Run AI Analysis"),
          React.createElement("p",  { className: "connect-desc" },
            "Click the button below to let the AI analyze your grades, attendance, projects, and GPA."
          ),
          React.createElement("button", {
            onClick:   runAnalysis,
            className: "analyze-btn"
          }, "\u2736 Analyze My Performance"),
          error
            ? React.createElement("div", { className: "error-msg" }, "\u26A0 " + error)
            : null
        )
      : null,

    loading
      ? React.createElement("div", { className: "ai-loading" },
          React.createElement("div", { className: "ai-spin"      }, "\u2736"),
          React.createElement("div", { className: "ai-load-text" }, "AI is analyzing your academic data..."),
          React.createElement("div", { className: "ai-load-sub"  }, "Running on your local server")
        )
      : null,

    analysis && !loading
      ? React.createElement("div", { className: "ai-results" },

          React.createElement("div", { className: "ai-summary-card" },
            React.createElement("div", { className: "section-label label-purple" }, "AI SUMMARY"),
            React.createElement("p",   { className: "summary-text" }, analysis.summary),
            React.createElement("div", { className: "forecast-box" },
              "\uD83D\uDCC8 GPA Forecast: " + analysis.gpaForecast
            )
          ),

          React.createElement("div", { className: "two-col" },
            React.createElement("div", { className: "card" },
              React.createElement("div", { className: "section-label label-teal" }, "\u2713 STRENGTHS"),
              (analysis.strengths || []).map(function(s, i) {
                return React.createElement("div", { key: i, className: "bullet-row" },
                  React.createElement("div", { className: "bullet bullet-teal" }),
                  React.createElement("div", { className: "bullet-text" }, s)
                );
              })
            ),
            React.createElement("div", { className: "card" },
              React.createElement("div", { className: "section-label label-red" }, "\u2717 WEAK AREAS"),
              (analysis.weaknesses || []).map(function(w, i) {
                return React.createElement("div", { key: i, className: "bullet-row" },
                  React.createElement("div", { className: "bullet bullet-red" }),
                  React.createElement("div", { className: "bullet-text" }, w)
                );
              }),
              analysis.riskCourses && analysis.riskCourses.length > 0
                ? React.createElement("div", { className: "risk-tag" },
                    "\uD83D\uDEA8 At Risk: " + analysis.riskCourses.join(", ")
                  )
                : null
            )
          ),

          React.createElement("div", { className: "card" },
            React.createElement("div", { className: "section-label label-yellow" }, "\u26A1 ACTION PLAN"),
            (analysis.actionPlan || []).map(function(item, i) {
              return React.createElement("div", { key: i, className: "action-row" },
                React.createElement("span", {
                  className: "priority-pill p-" + item.priority
                }, item.priority.toUpperCase()),
                React.createElement("div", null,
                  React.createElement("div", { className: "action-text"   }, item.action),
                  React.createElement("div", { className: "action-impact" }, "\u2192 " + item.impact)
                )
              );
            })
          ),

          React.createElement("div", { className: "two-col" },
            React.createElement("div", { className: "card" },
              React.createElement("div", { className: "section-label label-purple" }, "\uD83D\uDCDA STUDY TIPS"),
              (analysis.studyTips || []).map(function(tip, i) {
                return React.createElement("div", { key: i, className: "tip-row" },
                  (i + 1) + ". " + tip
                );
              })
            ),
            React.createElement("div", { className: "card" },
              React.createElement("div", { className: "section-label label-orange" }, "\uD83D\uDCDD EXAM STRATEGY"),
              React.createElement("p", { className: "exam-text" }, analysis.examAdvice)
            )
          ),

          React.createElement("div", { className: "motivational-card" },
            React.createElement("div", { className: "motive-icon" }, "\uD83D\uDCAA"),
            React.createElement("p",   { className: "motive-text" }, analysis.motivationalMessage)
          ),

          React.createElement("button", {
            onClick:   runAnalysis,
            className: "rerun-btn"
          }, "\u21BA Re-run Analysis")
        )
      : null
  );
}

// ════════════════════════════════════════════════════════════════
//  ROOT APP
// ════════════════════════════════════════════════════════════════
export default function App() {
  var stateStudent  = useState(null);
  var student       = stateStudent[0];
  var setStudent    = stateStudent[1];

  var stateLoggedIn = useState(false);
  var loggedIn      = stateLoggedIn[0];
  var setLoggedIn   = stateLoggedIn[1];

  var stateActive   = useState("dashboard");
  var active        = stateActive[0];
  var setActive     = stateActive[1];

  var stateLoading  = useState(false);
  var loading       = stateLoading[0];
  var setLoading    = stateLoading[1];

  var stateError    = useState(null);
  var error         = stateError[0];
  var setError      = stateError[1];

  function handleLogin(basicStudent) {
    if (!basicStudent || !basicStudent.id) {
      setError("Invalid student data.");
      return;
    }
    setLoading(true);
    setError(null);
    fetch(API + "/student/" + basicStudent.id)
      .then(function(r) {
        if (!r.ok) throw new Error("Server error " + r.status);
        return r.json();
      })
      .then(function(data) {
        data.courses       = data.courses       || [];
        data.projects      = data.projects      || [];
        data.announcements = data.announcements || [];
        setStudent(data);
        setLoggedIn(true);
        setLoading(false);
      })
      .catch(function(err) {
        setError("Failed to load data: " + err.message);
        setLoading(false);
      });
  }

  function handleLogout() {
    setStudent(null);
    setLoggedIn(false);
    setActive("dashboard");
    setError(null);
  }

  if (loading) {
    return React.createElement("div", { className: "full-center loading-screen" },
      "\u27F3 Loading your data..."
    );
  }

  if (error) {
    return React.createElement("div", { className: "full-center error-screen" },
      React.createElement("div", null,
        React.createElement("div", { style: { fontSize: "32px", marginBottom: "16px" } }, "\u26A0"),
        React.createElement("div", null, error),
        React.createElement("button", {
          onClick: function() { setError(null); setLoggedIn(false); },
          style: {
            marginTop:    "20px",
            padding:      "10px 20px",
            background:   "#7c5cf6",
            border:       "none",
            borderRadius: "8px",
            color:        "#fff",
            cursor:       "pointer",
            fontSize:     "14px"
          }
        }, "Back to Login")
      )
    );
  }

  if (!loggedIn) {
    return React.createElement(Login, { onLogin: handleLogin });
  }

  var pages = {
    dashboard: React.createElement(Dashboard, { student: student }),
    grades:    React.createElement(Grades,    { student: student }),
    projects:  React.createElement(Projects,  { student: student }),
    ai:        React.createElement(AIAdvisor, { studentId: student.id }),
  };

  return React.createElement("div", { className: "app-shell" },
    React.createElement(Sidebar, {
      active:    active,
      setActive: setActive,
      student:   student,
      onLogout:  handleLogout
    }),
    React.createElement("main", { className: "main-content" },
      pages[active]
    )
  );
}