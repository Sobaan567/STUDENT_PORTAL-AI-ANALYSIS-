import React, { useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

export default function Login({ onLogin }) {
  var stateRollNo   = useState("");
  var rollNo        = stateRollNo[0];
  var setRollNo     = stateRollNo[1];

  var statePassword = useState("");
  var password      = statePassword[0];
  var setPassword   = statePassword[1];

  var stateError    = useState(null);
  var error         = stateError[0];
  var setError      = stateError[1];

  var stateLoading  = useState(false);
  var loading       = stateLoading[0];
  var setLoading    = stateLoading[1];

  var stateShowPass = useState(false);
  var showPass      = stateShowPass[0];
  var setShowPass   = stateShowPass[1];

  function handleLogin() {
    if (!rollNo.trim() || !password.trim()) {
      setError("Please enter both Roll No and Password.");
      return;
    }
    setLoading(true);
    setError(null);
    fetch(API + "/login", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ roll_no: rollNo.trim(), password: password.trim() })
    })
      .then(function(res) {
        if (!res.ok) {
          return res.json().then(function(d) { throw new Error(d.error || "Login failed"); });
        }
        return res.json();
      })
      .then(function(data) {
        setLoading(false);
        onLogin(data.student);
      })
      .catch(function(e) {
        setError(e.message);
        setLoading(false);
      });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleLogin();
  }

  return React.createElement("div", { className: "login-page" },

    // LEFT PANEL
    React.createElement("div", { className: "login-left" },
      React.createElement("div", { className: "login-blob login-blob-1" }),
      React.createElement("div", { className: "login-blob login-blob-2" }),

      React.createElement("div", { className: "login-brand" },
        React.createElement("div", { className: "logo-sub" }, "ACADEMIC"),
        React.createElement("div", { className: "logo-title" },
          "NEXUS",
          React.createElement("span", { className: "logo-dot" }, ".")
        )
      ),

      React.createElement("div", { className: "login-left-content" },
        React.createElement("div", { className: "login-badge" }, "\u2736 Student Portal 2025"),
        React.createElement("h2", { className: "login-tagline" }, "Your Academic Journey,"),
        React.createElement("h2", { className: "login-tagline login-tagline-accent" }, "All in One Place."),
        React.createElement("p",  { className: "login-tagline-sub" },
          "Track your grades, projects, attendance and get AI-powered advice to boost your GPA."
        ),
        React.createElement("div", { className: "login-features" },
          React.createElement("div", { className: "feature-pill" }, "\u25C8 Grade Tracking"),
          React.createElement("div", { className: "feature-pill" }, "\u25C9 Project Monitor"),
          React.createElement("div", { className: "feature-pill" }, "\u2736 AI Advisor"),
          React.createElement("div", { className: "feature-pill" }, "\u229E Dashboard")
        )
      ),

      React.createElement("div", { className: "login-left-footer" },
        React.createElement("span", null, "Bachelor of Computer Engineering"),
        React.createElement("span", { className: "login-footer-sep" }, "\u00B7"),
        React.createElement("span", null, "2023 Batch")
      )
    ),

    // RIGHT PANEL
    React.createElement("div", { className: "login-right" },
      React.createElement("div", { className: "login-box" },

        React.createElement("div", { className: "login-header" },
          React.createElement("div", { className: "login-icon-wrap" },
            React.createElement("div", { className: "login-icon" }, "\u25C8")
          ),
          React.createElement("h1", { className: "login-title" }, "Welcome Back"),
          React.createElement("p",  { className: "login-sub"   },
            "Sign in with your roll number and password"
          )
        ),

        React.createElement("div", { className: "login-form" },

          // Roll No
          React.createElement("div", { className: "form-group" },
            React.createElement("label", { className: "form-label" }, "ROLL NUMBER"),
            React.createElement("div",   { className: "input-wrap" },
              React.createElement("span", { className: "input-icon" }, "\u25C8"),
              React.createElement("input", {
                type:        "text",
                className:   "form-input form-input-icon",
                placeholder: "e.g. 2023F-BCE-075",
                value:       rollNo,
                onChange:    function(e) { setRollNo(e.target.value); },
                onKeyDown:   handleKeyDown
              })
            )
          ),

          // Password
          React.createElement("div", { className: "form-group" },
            React.createElement("label", { className: "form-label" }, "PASSWORD"),
            React.createElement("div",   { className: "input-wrap" },
              React.createElement("span", { className: "input-icon" }, "\u2B21"),
              React.createElement("input", {
                type:        showPass ? "text" : "password",
                className:   "form-input form-input-icon form-input-icon-right",
                placeholder: "Enter your password",
                value:       password,
                onChange:    function(e) { setPassword(e.target.value); },
                onKeyDown:   handleKeyDown
              }),
              React.createElement("button", {
                className: "show-pass-btn",
                onClick:   function() { setShowPass(!showPass); },
                type:      "button"
              }, showPass ? "HIDE" : "SHOW")
            )
          ),

          // Error
          error
            ? React.createElement("div", { className: "login-error" },
                React.createElement("span", null, "\u26A0 "),
                React.createElement("span", null, error)
              )
            : null,

          // Submit
          React.createElement("button", {
            onClick:   handleLogin,
            disabled:  loading,
            className: "login-submit-btn " + (loading ? "btn-loading" : "")
          },
            loading ? "\u27F3 Signing in..." : "Sign In \u2192"
          )
        )
      )
    )
  );
}