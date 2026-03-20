import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTopics, fetchProgress, toggleProgress } from "../services/topicsApi";

const DIFFICULTY_CLASS = {
    Easy: "badge-easy",
    Medium: "badge-medium",
    Tough: "badge-tough",
};

function ResourceLinks({ youtubeLink, practiceLink, articleLink }) {
    return (
        <div className="resource-links">
            {practiceLink && (
                <a href={practiceLink} target="_blank" rel="noreferrer" className="resource-link practice">
                    💻 Practice
                </a>
            )}
            {youtubeLink && (
                <a href={youtubeLink} target="_blank" rel="noreferrer" className="resource-link youtube">
                    ▶ YouTube
                </a>
            )}
            {articleLink && (
                <a href={articleLink} target="_blank" rel="noreferrer" className="resource-link article">
                    📄 Article
                </a>
            )}
        </div>
    );
}

function TopicSection({ topic, completedIds, onToggle }) {
    const [isOpen, setIsOpen] = useState(true);

    const completedCount = topic.problems.filter((p) => completedIds.has(p.id)).length;

    return (
        <div className="topic-section">
            <button
                className="topic-header"
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
            >
                <span className="topic-title">{topic.title}</span>
                <span className="topic-meta">
                    {completedCount}/{topic.problems.length} done
                    <span className="topic-chevron">{isOpen ? "▲" : "▼"}</span>
                </span>
            </button>

            {isOpen && (
                <div className="problems-list">
                    {topic.problems.map((problem) => {
                        const isDone = completedIds.has(problem.id);
                        return (
                            <div key={problem.id} className={`problem-row ${isDone ? "problem-done" : ""}`}>
                                <div className="problem-info">
                                    <input
                                        type="checkbox"
                                        className="problem-checkbox"
                                        checked={isDone}
                                        onChange={() => onToggle(problem.id)}
                                        id={`cb-${problem.id}`}
                                    />
                                    <label htmlFor={`cb-${problem.id}`} className="problem-title">
                                        {problem.title}
                                    </label>
                                    <span className={`difficulty-badge ${DIFFICULTY_CLASS[problem.difficulty]}`}>
                                        {problem.difficulty}
                                    </span>
                                </div>
                                <ResourceLinks
                                    youtubeLink={problem.youtubeLink}
                                    practiceLink={problem.practiceLink}
                                    articleLink={problem.articleLink}
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function Dashboard({ user, onLogout }) {
    const [topics, setTopics] = useState([]);
    const [completedIds, setCompletedIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const totalProblems = topics.reduce((count, topic) => count + topic.problems.length, 0);
    const completedProblems = completedIds.size;
    const remainingProblems = Math.max(totalProblems - completedProblems, 0);
    const completionRate = totalProblems > 0
        ? Math.round((completedProblems / totalProblems) * 100)
        : 0;

    useEffect(() => {
        async function loadData() {
            try {
                const [topicsData, progressData] = await Promise.all([
                    fetchTopics(),
                    fetchProgress(),
                ]);
                setTopics(topicsData.data || []);
                setCompletedIds(new Set(progressData.completedIds || []));
            } catch (err) {
                setError("Failed to load data. Please refresh.");
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    async function handleToggle(problemId) {
        // Optimistically update UI
        setCompletedIds((prev) => {
            const next = new Set(prev);
            if (next.has(problemId)) {
                next.delete(problemId);
            } else {
                next.add(problemId);
            }
            return next;
        });

        try {
            await toggleProgress(problemId);
        } catch (err) {
            // Revert on failure
            setCompletedIds((prev) => {
                const next = new Set(prev);
                if (next.has(problemId)) {
                    next.delete(problemId);
                } else {
                    next.add(problemId);
                }
                return next;
            });
        }
    }

    return (
        <div className="dashboard-page">
            <header className="dashboard-navbar">
                <div className="navbar-left">
                    <div className="navbar-brand">
                        <div className="navbar-brand-row">
                            <span className="navbar-logo" aria-hidden="true">🧠</span>
                            <p className="navbar-app-name">DSA Sheet</p>
                        </div>
                        <p className="navbar-app-tagline">Practice daily, improve consistently.</p>
                    </div>
                    <div className="navbar-user">
                        <span className="navbar-label">Signed in as</span>
                        <strong className="navbar-name">{user?.name || "Student"}</strong>
                        <span className={`role-pill ${user?.role === "admin" ? "role-pill-admin" : "role-pill-student"}`}>
                            {user?.role === "admin" ? "Admin" : "Student"}
                        </span>
                    </div>
                </div>

                <div className="navbar-right">
                    <div className="navbar-actions">
                        {user?.role === "admin" ? (
                            <Link className="secondary-link-btn" to="/admin">
                                Open Admin Panel
                            </Link>
                        ) : null}
                        <button className="secondary-btn" type="button" onClick={onLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <section className="dashboard-intro-card">
                <p className="dashboard-caption">DSA Sheet</p>
                <h1 className="dashboard-title">Your Learning Dashboard</h1>
                <p className="dashboard-description">
                    Learn DSA in a structured way. Open a topic, solve problems, and use practice/video/article
                    resources to improve your problem-solving consistency every day.
                </p>
            </section>

            <section className="dashboard-summary" aria-label="Progress summary">
                <div className="summary-item">
                    <p className="summary-label">Topics</p>
                    <p className="summary-value">{topics.length}</p>
                </div>
                <div className="summary-item">
                    <p className="summary-label">Completed</p>
                    <p className="summary-value">{completedProblems}</p>
                </div>
                <div className="summary-item">
                    <p className="summary-label">Remaining</p>
                    <p className="summary-value">{remainingProblems}</p>
                </div>
                <div className="summary-item">
                    <p className="summary-label">Progress</p>
                    <p className="summary-value">{completionRate}%</p>
                </div>
            </section>

            <main className="topics-container">
                {loading && <p className="status-text">Loading...</p>}
                {error && <p className="status-text error-message">{error}</p>}
                {!loading && !error && topics.length === 0 && (
                    <p className="status-text">No topics found. Run the seed script on the server.</p>
                )}
                {!loading && topics.map((topic) => (
                    <TopicSection
                        key={topic.id}
                        topic={topic}
                        completedIds={completedIds}
                        onToggle={handleToggle}
                    />
                ))}
            </main>
        </div>
    );
}

export default Dashboard;
