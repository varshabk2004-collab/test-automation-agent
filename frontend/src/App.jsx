import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  Bot,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  FlaskConical,
  History,
  LayoutDashboard,
  Play,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  XCircle,
  Zap,
} from "lucide-react";
import "./App.css";

const API_BASE = "http://127.0.0.1:5001";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [targetUrl, setTargetUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState(false);
  const [testCases, setTestCases] = useState([]);
  const [results, setResults] = useState([]);
  const [runs, setRuns] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [summary, setSummary] = useState({
    total: 0,
    passed: 0,
    failed: 0,
    pass_rate: 0,
  });

  useEffect(() => {
    checkBackend();
    loadRuns();
  }, []);

  const checkBackend = async () => {
    try {
      await axios.get(`${API_BASE}/api/health`);
      setHealth(true);
    } catch {
      setHealth(false);
    }
  };

  const loadRuns = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/test-runs`);
      setRuns(response.data.runs || []);
    } catch {
      setRuns([]);
    }
  };

  const generateTests = async () => {
    if (!targetUrl.trim()) {
      setError("Please enter the application URL.");
      setMessage("");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.post(
        `${API_BASE}/api/test-cases/generate`,
        {
          target_url: targetUrl.trim(),
        }
      );

      setTestCases(response.data.test_cases || []);
      setResults([]);

      setMessage(
        `${response.data.total_tests} test cases generated successfully.`
      );

      setActivePage("generator");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate test cases. Check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const runTests = async () => {
    if (!targetUrl.trim()) {
      setError("Please enter the application URL.");
      setMessage("");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.post(
        `${API_BASE}/api/test-runs`,
        {
          target_url: targetUrl.trim(),
        }
      );

      const data = response.data;

      setSummary({
        total: data.summary?.total || 0,
        passed: data.summary?.passed || 0,
        failed: data.summary?.failed || 0,
        pass_rate: data.summary?.pass_rate || 0,
      });

      setResults(data.results || []);
      setMessage(`Test Run #${data.run_id} completed successfully.`);

      await loadRuns();

      setActivePage("runner");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to execute tests. Check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetResults = () => {
    setTestCases([]);
    setResults([]);
    setSummary({
      total: 0,
      passed: 0,
      failed: 0,
      pass_rate: 0,
    });
    setMessage("");
    setError("");
  };

  const pageTitle = {
    dashboard: "Testing Dashboard",
    generator: "Test Case Generator",
    runner: "Test Runner",
    reports: "Test Reports",
    history: "Test History",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Bot size={24} />
          </div>
          <div>
            <h2>TestPilot AI</h2>
            <span>Automation Platform</span>
          </div>
        </div>

        <div className="menu-title">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={activePage === "dashboard" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("dashboard")}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <button
            className={activePage === "generator" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("generator")}
          >
            <ClipboardList size={18} />
            Test Generator
          </button>

          <button
            className={activePage === "runner" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("runner")}
          >
            <Play size={18} />
            Test Runner
          </button>

          <button
            className={activePage === "reports" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("reports")}
          >
            <Activity size={18} />
            Test Reports
          </button>

          <button
            className={activePage === "history" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("history")}
          >
            <History size={18} />
            Test History
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className={health ? "connection-dot online" : "connection-dot"} />
            <div>
              <strong>{health ? "Backend Online" : "Backend Offline"}</strong>
              <span>Flask Test Engine</span>
            </div>
          </div>

          <div className="profile-card">
            <div className="profile-avatar">V</div>
            <div>
              <strong>Developer</strong>
              <span>Test Engineer</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">TEST AUTOMATION PLATFORM</div>
            <h1>{pageTitle[activePage]}</h1>
            <p>
              Automated testing, execution and intelligent failure analysis.
            </p>
          </div>

          <div className="topbar-right">
            <button
              className="refresh-btn"
              onClick={() => {
                checkBackend();
                loadRuns();
              }}
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>

            <div className="top-profile">V</div>
          </div>
        </header>

        <div className="content">
          {error && (
            <div className="alert error-alert">
              <CircleAlert size={19} />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="alert success-alert">
              <CheckCircle2 size={19} />
              <span>{message}</span>
            </div>
          )}

          {activePage === "dashboard" && (
            <>
              <section className="hero-card">
                <div className="hero-left">
                  <div className="hero-badge">
                    <Zap size={14} />
                    AI-POWERED
                  </div>

                  <h2>Automate your application testing</h2>

                  <p>
                    Enter your application URL, generate test scenarios and
                    execute them automatically from one dashboard.
                  </p>

                  <div className="target-form">
                    <div className="url-input-wrapper">
                      <Search size={18} />
                      <input
                        type="text"
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                        placeholder="http://127.0.0.1:5000"
                      />
                    </div>

                    <button
                      className="primary-btn"
                      onClick={generateTests}
                      disabled={loading}
                    >
                      {loading ? "Generating..." : "Generate Tests"}
                    </button>

                    <button
                      className="secondary-btn"
                      onClick={runTests}
                      disabled={loading}
                    >
                      <Play size={16} />
                      Run Tests
                    </button>
                  </div>
                </div>

                <div className="hero-illustration">
                  <Bot size={64} />
                  <span>Smart Testing Agent</span>
                </div>
              </section>

              <section className="stats-grid">
                <StatCard
                  icon={<FlaskConical size={21} />}
                  label="Total Tests"
                  value={summary.total}
                  className="blue"
                />

                <StatCard
                  icon={<CheckCircle2 size={21} />}
                  label="Passed"
                  value={summary.passed}
                  className="green"
                />

                <StatCard
                  icon={<XCircle size={21} />}
                  label="Failed"
                  value={summary.failed}
                  className="red"
                />

                <StatCard
                  icon={<ShieldCheck size={21} />}
                  label="Pass Rate"
                  value={`${summary.pass_rate}%`}
                  className="purple"
                />
              </section>

              <section className="two-column">
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Latest Test Results</h3>
                      <p>Results from the most recent execution.</p>
                    </div>

                    <button
                      className="link-btn"
                      onClick={() => setActivePage("runner")}
                    >
                      View All
                    </button>
                  </div>

                  {results.length === 0 ? (
                    <EmptyState
                      icon={<FlaskConical size={27} />}
                      title="No test results yet"
                      text="Generate and run your first test suite."
                    />
                  ) : (
                    <ResultsTable results={results.slice(0, 5)} />
                  )}
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Agent Status</h3>
                      <p>Current testing environment.</p>
                    </div>
                  </div>

                  <div className="status-list">
                    <StatusRow
                      label="Flask Test Engine"
                      status={health ? "Online" : "Offline"}
                      online={health}
                    />
                    <StatusRow
                      label="API Test Runner"
                      status="Ready"
                      online
                    />
                    <StatusRow
                      label="AI Analysis"
                      status="Ready"
                      online
                    />
                    <StatusRow
                      label="Report Engine"
                      status="Ready"
                      online
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {activePage === "generator" && (
            <section className="page-section">
              <div className="panel large-panel">
                <div className="panel-header">
                  <div>
                    <h3>Generate Test Cases</h3>
                    <p>
                      The current engine creates baseline health and negative
                      endpoint tests.
                    </p>
                  </div>

                  <div className="mini-badge">
                    {testCases.length} Tests
                  </div>
                </div>

                <div className="generator-form">
                  <label>Target Application URL</label>

                  <div className="wide-input">
                    <Search size={18} />
                    <input
                      type="text"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="http://127.0.0.1:5000"
                    />
                  </div>

                  <button
                    className="primary-btn large-btn"
                    onClick={generateTests}
                    disabled={loading}
                  >
                    <Bot size={18} />
                    {loading ? "Generating..." : "Generate Test Cases"}
                  </button>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h3>Generated Test Cases</h3>
                    <p>Tests generated for the selected target.</p>
                  </div>
                </div>

                {testCases.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardList size={27} />}
                    title="No test cases generated"
                    text="Enter a URL and generate tests."
                  />
                ) : (
                  <div className="test-case-list">
                    {testCases.map((test) => (
                      <div className="test-case-card" key={test.test_id}>
                        <div className="test-id">{test.test_id}</div>

                        <div className="test-content">
                          <strong>{test.name}</strong>
                          <span>{test.endpoint}</span>
                        </div>

                        <div className="method-badge">{test.method}</div>

                        <div className="expected-badge">
                          Expected {test.expected_status}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {activePage === "runner" && (
            <section className="page-section">
              <div className="run-banner">
                <div>
                  <div className="hero-badge">
                    <Play size={14} />
                    TEST EXECUTION
                  </div>

                  <h2>Execute automated tests</h2>

                  <p>
                    Run the generated suite against your approved target
                    environment.
                  </p>
                </div>

                <button
                  className="primary-btn"
                  onClick={runTests}
                  disabled={loading}
                >
                  <Play size={17} />
                  {loading ? "Running..." : "Run Test Suite"}
                </button>
              </div>

              <section className="stats-grid runner-stats">
                <StatCard
                  icon={<FlaskConical size={21} />}
                  label="Total"
                  value={summary.total}
                  className="blue"
                />

                <StatCard
                  icon={<CheckCircle2 size={21} />}
                  label="Passed"
                  value={summary.passed}
                  className="green"
                />

                <StatCard
                  icon={<XCircle size={21} />}
                  label="Failed"
                  value={summary.failed}
                  className="red"
                />

                <StatCard
                  icon={<ShieldCheck size={21} />}
                  label="Pass Rate"
                  value={`${summary.pass_rate}%`}
                  className="purple"
                />
              </section>

              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h3>Execution Results</h3>
                    <p>Detailed result of the latest execution.</p>
                  </div>

                  <button className="outline-btn" onClick={resetResults}>
                    Reset
                  </button>
                </div>

                {results.length === 0 ? (
                  <EmptyState
                    icon={<Play size={27} />}
                    title="No execution results"
                    text="Enter a target URL and run the test suite."
                  />
                ) : (
                  <ResultsTable results={results} detailed />
                )}
              </div>
            </section>
          )}

          {activePage === "reports" && (
            <section className="page-section">
              <div className="panel report-summary">
                <div>
                  <div className="hero-badge">
                    <Activity size={14} />
                    TEST REPORT
                  </div>

                  <h2>Latest execution summary</h2>

                  <p>
                    Review the current automation quality metrics below.
                  </p>
                </div>

                <div className="report-score">
                  <strong>{summary.pass_rate}%</strong>
                  <span>Pass Rate</span>
                </div>
              </div>

              <div className="two-column">
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Quality Metrics</h3>
                      <p>Current test execution.</p>
                    </div>
                  </div>

                  <MetricRow label="Total Tests" value={summary.total} />
                  <MetricRow label="Passed Tests" value={summary.passed} />
                  <MetricRow label="Failed Tests" value={summary.failed} />
                  <MetricRow
                    label="Pass Rate"
                    value={`${summary.pass_rate}%`}
                  />
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Failed Tests</h3>
                      <p>Issues requiring attention.</p>
                    </div>
                  </div>

                  {summary.failed === 0 ? (
                    <EmptyState
                      icon={<CheckCircle2 size={27} />}
                      title="No failed tests"
                      text="All executed tests passed."
                    />
                  ) : (
                    <div className="failure-summary">
                      {results
                        .filter((r) => r.result === "FAIL")
                        .map((r) => (
                          <div className="failure-row" key={r.test_id}>
                            <CircleAlert size={18} />
                            <div>
                              <strong>{r.test_id}</strong>
                              <span>{r.test_name}</span>
                              <small>
                                {r.severity || "MEDIUM"} severity
                              </small>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {activePage === "history" && (
            <section className="page-section">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h3>Execution History</h3>
                    <p>All saved test execution runs.</p>
                  </div>

                  <button className="outline-btn" onClick={loadRuns}>
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                </div>

                {runs.length === 0 ? (
                  <EmptyState
                    icon={<History size={27} />}
                    title="No test history"
                    text="Your test executions will appear here."
                  />
                ) : (
                  <div className="history-table-wrapper">
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th>Run</th>
                          <th>Target</th>
                          <th>Total</th>
                          <th>Passed</th>
                          <th>Failed</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {runs.map((run) => (
                          <tr key={run.id}>
                            <td>#{run.id}</td>
                            <td>{run.target_url}</td>
                            <td>{run.total}</td>
                            <td className="success-text">{run.passed}</td>
                            <td className="danger-text">{run.failed}</td>
                            <td>
                              <span className="status-badge">
                                {run.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, className }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${className}`}>{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  );
}

function StatusRow({ label, status, online }) {
  return (
    <div className="status-row">
      <div className={`status-small-dot ${online ? "online" : ""}`} />

      <div>
        <strong>{label}</strong>
        <span>{status}</span>
      </div>

      {online ? (
        <CheckCircle2 size={18} className="success-icon" />
      ) : (
        <CircleAlert size={18} className="danger-icon" />
      )}
    </div>
  );
}

function ResultsTable({ results, detailed = false }) {
  return (
    <div className="results-list">
      {results.map((result) => (
        <div className="result-item" key={result.test_id}>
          <div className="result-main">
            <div className="result-id">{result.test_id}</div>

            <div className="result-info">
              <strong>{result.test_name}</strong>
              <span>{result.endpoint}</span>
            </div>

            <div className="result-meta">
              <span>{result.method}</span>
              <span>Expected {result.expected_status}</span>
              <span>Actual {result.actual_status ?? "N/A"}</span>
            </div>

            <div
              className={`result-badge ${
                result.result === "PASS" ? "pass" : "fail"
              }`}
            >
              {result.result === "PASS" ? (
                <CheckCircle2 size={16} />
              ) : (
                <XCircle size={16} />
              )}

              {result.result}
            </div>
          </div>

          {detailed && result.result === "FAIL" && (
            <div className="analysis-box">
              <div className="analysis-title">
                <Bot size={16} />
                AI Failure Analysis
              </div>

              <p>{result.ai_analysis}</p>

              {result.error_message && (
                <small>{result.error_message}</small>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function MetricRow({ label, value }) {
  return (
    <div className="metric-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;