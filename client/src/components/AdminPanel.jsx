import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTopics } from "../services/topicsApi";
import { createProblem, createTopic, deleteProblem, deleteTopic } from "../services/adminApi";

const DIFFICULTIES = ["Easy", "Medium", "Tough"];

function initialTopicForm() {
    return { title: "", order: "" };
}

function initialProblemForm() {
    return {
        topicId: "",
        title: "",
        difficulty: "Easy",
        youtubeLink: "",
        practiceLink: "",
        articleLink: "",
    };
}

function AdminPanel({ user, onLogout }) {
    const [topics, setTopics] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [topicForm, setTopicForm] = useState(initialTopicForm());
    const [problemForm, setProblemForm] = useState(initialProblemForm());
    const [isSavingTopic, setIsSavingTopic] = useState(false);
    const [isSavingProblem, setIsSavingProblem] = useState(false);
    const [deletingTopicId, setDeletingTopicId] = useState("");
    const [deletingProblemId, setDeletingProblemId] = useState("");

    async function loadTopics() {
        try {
            setPageError("");
            const response = await fetchTopics();
            const items = response.data || [];
            setTopics(items);
            setProblemForm((prev) => ({
                ...prev,
                topicId: prev.topicId || items[0]?.id || "",
            }));
        } catch (_error) {
            setPageError("Failed to load admin data.");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        loadTopics();
    }, []);

    const sortedTopics = useMemo(
        () => [...topics].sort((first, second) => first.order - second.order),
        [topics]
    );

    function handleTopicInputChange(event) {
        const { name, value } = event.target;
        setTopicForm((prev) => ({ ...prev, [name]: value }));
    }

    function handleProblemInputChange(event) {
        const { name, value } = event.target;
        setProblemForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleCreateTopic(event) {
        event.preventDefault();
        setSuccessMessage("");
        setPageError("");
        setIsSavingTopic(true);

        try {
            await createTopic({
                title: topicForm.title,
                order: topicForm.order === "" ? 0 : Number(topicForm.order),
            });
            setTopicForm(initialTopicForm());
            setSuccessMessage("Topic added successfully.");
            await loadTopics();
        } catch (error) {
            setPageError(error?.response?.data?.message || "Failed to add topic.");
        } finally {
            setIsSavingTopic(false);
        }
    }

    async function handleCreateProblem(event) {
        event.preventDefault();
        setSuccessMessage("");
        setPageError("");
        setIsSavingProblem(true);

        try {
            await createProblem(problemForm.topicId, {
                title: problemForm.title,
                difficulty: problemForm.difficulty,
                youtubeLink: problemForm.youtubeLink,
                practiceLink: problemForm.practiceLink,
                articleLink: problemForm.articleLink,
            });
            setProblemForm((prev) => ({
                ...initialProblemForm(),
                topicId: prev.topicId,
            }));
            setSuccessMessage("Problem added successfully.");
            await loadTopics();
        } catch (error) {
            setPageError(error?.response?.data?.message || "Failed to add problem.");
        } finally {
            setIsSavingProblem(false);
        }
    }

    async function handleDeleteTopic(topicId) {
        const confirmed = window.confirm("Delete this topic and all its problems?");
        if (!confirmed) {
            return;
        }

        setSuccessMessage("");
        setPageError("");
        setDeletingTopicId(topicId);

        try {
            await deleteTopic(topicId);
            setSuccessMessage("Topic deleted successfully.");
            await loadTopics();
        } catch (error) {
            setPageError(error?.response?.data?.message || "Failed to delete topic.");
        } finally {
            setDeletingTopicId("");
        }
    }

    async function handleDeleteProblem(problemId) {
        const confirmed = window.confirm("Delete this problem?");
        if (!confirmed) {
            return;
        }

        setSuccessMessage("");
        setPageError("");
        setDeletingProblemId(problemId);

        try {
            await deleteProblem(problemId);
            setSuccessMessage("Problem deleted successfully.");
            await loadTopics();
        } catch (error) {
            setPageError(error?.response?.data?.message || "Failed to delete problem.");
        } finally {
            setDeletingProblemId("");
        }
    }

    return (
        <div className="dashboard-page admin-page">
            <header className="dashboard-header admin-header">
                <div>
                    <p className="dashboard-caption">Admin Panel</p>
                    <h1 className="dashboard-title">Manage DSA Materials</h1>
                    <p className="dashboard-subtitle">Signed in as {user?.email || "admin"}</p>
                </div>
                <div className="header-actions">
                    <Link className="secondary-link-btn" to="/dashboard">
                        Back to Dashboard
                    </Link>
                    <button className="secondary-btn" type="button" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {(pageError || successMessage) && (
                <div className="admin-feedback-wrap">
                    {pageError ? <p className="error-message admin-feedback">{pageError}</p> : null}
                    {successMessage ? <p className="success-message admin-feedback">{successMessage}</p> : null}
                </div>
            )}

            <main className="admin-layout">
                <section className="admin-card">
                    <h2 className="admin-card-title">Add Topic</h2>
                    <form className="admin-form" onSubmit={handleCreateTopic}>
                        <label className="field-label" htmlFor="topic-title">Topic title</label>
                        <input
                            id="topic-title"
                            name="title"
                            type="text"
                            value={topicForm.title}
                            onChange={handleTopicInputChange}
                            placeholder="Arrays"
                            required
                        />

                        <label className="field-label" htmlFor="topic-order">Order</label>
                        <input
                            id="topic-order"
                            name="order"
                            type="number"
                            value={topicForm.order}
                            onChange={handleTopicInputChange}
                            placeholder="1"
                            min="0"
                        />

                        <button className="primary-btn" type="submit" disabled={isSavingTopic}>
                            {isSavingTopic ? "Adding topic..." : "Add Topic"}
                        </button>
                    </form>
                </section>

                <section className="admin-card">
                    <h2 className="admin-card-title">Add Problem</h2>
                    <form className="admin-form" onSubmit={handleCreateProblem}>
                        <label className="field-label" htmlFor="problem-topic">Topic</label>
                        <select
                            id="problem-topic"
                            name="topicId"
                            value={problemForm.topicId}
                            onChange={handleProblemInputChange}
                            required
                        >
                            <option value="">Select topic</option>
                            {sortedTopics.map((topic) => (
                                <option key={topic.id} value={topic.id}>
                                    {topic.title}
                                </option>
                            ))}
                        </select>

                        <label className="field-label" htmlFor="problem-title">
                            Problem title <span className="required-mark">*</span>
                        </label>
                        <input
                            id="problem-title"
                            name="title"
                            type="text"
                            value={problemForm.title}
                            onChange={handleProblemInputChange}
                            placeholder="Two Sum"
                            required
                        />

                        <label className="field-label" htmlFor="problem-difficulty">
                            Difficulty <span className="required-mark">*</span>
                        </label>
                        <select
                            id="problem-difficulty"
                            name="difficulty"
                            value={problemForm.difficulty}
                            onChange={handleProblemInputChange}
                            required
                        >
                            {DIFFICULTIES.map((difficulty) => (
                                <option key={difficulty} value={difficulty}>
                                    {difficulty}
                                </option>
                            ))}
                        </select>

                        <label className="field-label" htmlFor="problem-practice">
                            Practice link (LeetCode or Codeforces) <span className="required-mark">*</span>
                        </label>
                        <input
                            id="problem-practice"
                            name="practiceLink"
                            type="url"
                            value={problemForm.practiceLink}
                            onChange={handleProblemInputChange}
                            placeholder="https://leetcode.com/... or https://codeforces.com/..."
                            required
                        />

                        <label className="field-label" htmlFor="problem-youtube">YouTube link</label>
                        <input
                            id="problem-youtube"
                            name="youtubeLink"
                            type="url"
                            value={problemForm.youtubeLink}
                            onChange={handleProblemInputChange}
                            placeholder="https://youtube.com/..."
                        />

                        <label className="field-label" htmlFor="problem-article">Article link</label>
                        <input
                            id="problem-article"
                            name="articleLink"
                            type="url"
                            value={problemForm.articleLink}
                            onChange={handleProblemInputChange}
                            placeholder="https://..."
                        />

                        <button className="primary-btn" type="submit" disabled={isSavingProblem || !problemForm.topicId}>
                            {isSavingProblem ? "Adding problem..." : "Add Problem"}
                        </button>
                    </form>
                </section>

                <section className="admin-card admin-card-wide">
                    <h2 className="admin-card-title">Manage Topics & Problems</h2>

                    {isLoading ? <p className="status-text">Loading materials...</p> : null}

                    {!isLoading && sortedTopics.length === 0 ? (
                        <p className="status-text">No topics available yet.</p>
                    ) : null}

                    {!isLoading && sortedTopics.length > 0 ? (
                        <div className="admin-topic-list">
                            {sortedTopics.map((topic) => (
                                <div key={topic.id} className="admin-topic-item">
                                    <div className="admin-topic-top">
                                        <div>
                                            <h3 className="admin-topic-title">{topic.title}</h3>
                                            <p className="admin-topic-meta">Order: {topic.order} · {topic.problems.length} problems</p>
                                        </div>
                                        <button
                                            className="topic-delete-btn"
                                            type="button"
                                            onClick={() => handleDeleteTopic(topic.id)}
                                            disabled={deletingTopicId === topic.id}
                                        >
                                            {deletingTopicId === topic.id ? "Deleting..." : "Delete Topic"}
                                        </button>
                                    </div>

                                    <div className="admin-problem-list">
                                        {topic.problems.map((problem) => (
                                            <div key={problem.id} className="admin-problem-item">
                                                <div>
                                                    <p className="admin-problem-title">{problem.title}</p>
                                                    <p className="admin-problem-meta">{problem.difficulty}</p>
                                                </div>
                                                <button
                                                    className="problem-delete-btn"
                                                    type="button"
                                                    onClick={() => handleDeleteProblem(problem.id)}
                                                    disabled={deletingProblemId === problem.id}
                                                    aria-label={`Delete ${problem.title}`}
                                                    title="Delete problem"
                                                >
                                                    {deletingProblemId === problem.id ? "Deleting..." : "🗑 Delete"}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </section>
            </main>
        </div>
    );
}

export default AdminPanel;
