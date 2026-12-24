"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { backend } from "../lib/backend-client";
import { ApplicationBoard } from "./application-board";
import {
  applicationStatuses,
  type Application,
  type ApplicationFields,
  type ApplicationStatus,
} from "../lib/application-types";

type EditorState = { mode: "add" } | { mode: "edit"; application: Application };

const emptyFields: ApplicationFields = {
  company: "",
  role: "",
  applied_date: new Date().toISOString().slice(0, 10),
  status: "Applied",
  notes: "",
};

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(company: string) {
  return company
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function statusClass(status: ApplicationStatus) {
  return `status-${status.toLowerCase().replaceAll(" ", "-")}`;
}

export function ApplicationDashboard({
  name,
  initialView = "list",
}: {
  name: string;
  initialView?: "list" | "board";
}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "All">(
    "All",
  );
  const [sortOrder, setSortOrder] = useState("newest");
  const [viewMode, setViewMode] = useState<"list" | "board">(initialView);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [movingId, setMovingId] = useState<number | null>(null);
  const [followingUpId, setFollowingUpId] = useState<number | null>(null);

  const loadApplications = useCallback(async () => {
    try {
      const { data, error } = await backend
        .from("applications")
        .select("*")
        .order("applied_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setApplications(data ?? []);
      setNow(Date.now());
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Applications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadApplications);
  }, [loadApplications]);

  useEffect(() => {
    const refreshClock = () => setNow(Date.now());
    refreshClock();
    const timer = window.setInterval(refreshClock, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function syncViewFromHash() {
      if (window.location.hash === "#board") setViewMode("board");
      if (window.location.hash === "#applications") setViewMode("list");
    }

    syncViewFromHash();
    window.addEventListener("hashchange", syncViewFromHash);
    return () => window.removeEventListener("hashchange", syncViewFromHash);
  }, []);

  const visibleApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = applications.filter((application) => {
      const matchesSearch =
        !query ||
        application.company.toLowerCase().includes(query) ||
        application.role.toLowerCase().includes(query) ||
        (application.notes ?? "").toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "All" || application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
    return [...filtered].sort((a, b) => {
      if (sortOrder === "oldest") return a.applied_date.localeCompare(b.applied_date);
      if (sortOrder === "company-asc") return a.company.localeCompare(b.company);
      if (sortOrder === "company-desc") return b.company.localeCompare(a.company);
      return b.applied_date.localeCompare(a.applied_date);
    });
  }, [applications, search, statusFilter, sortOrder]);

  const followUpApplications = applications.filter((application) =>
    ["Applied", "In Review", "Interview"].includes(application.status) &&
    now - new Date(application.updated_at).getTime() >= 7 * 24 * 60 * 60 * 1000,
  );

  const inProgress = applications.filter((application) =>
    ["Applied", "In Review", "Interview", "Offer"].includes(
      application.status,
    ),
  ).length;
  const interviewCount = applications.filter(
    (application) => application.status === "Interview",
  ).length;
  const respondedCount = applications.filter((application) =>
    ["Interview", "Offer", "Rejected"].includes(application.status),
  ).length;
  const responseRate = applications.length
    ? Math.round((respondedCount / applications.length) * 100)
    : 0;

  async function saveApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;

    setSaving(true);
    setMutationError("");
    const formData = new FormData(event.currentTarget);
    const fields: ApplicationFields = {
      company: String(formData.get("company") ?? "").trim(),
      role: String(formData.get("role") ?? "").trim(),
      applied_date: String(formData.get("applied_date") ?? ""),
      status: String(formData.get("status") ?? "Applied") as ApplicationStatus,
      notes: String(formData.get("notes") ?? "").trim() || null,
    };

    try {
      if (editor.mode === "add") {
        const { error } = await backend
          .from("applications")
          .insert(fields)
          .select("id")
          .single();

        if (error) throw new Error(error.message);
      } else {
        const { error } = await backend
          .from("applications")
          .update(fields)
          .eq("id", editor.application.id)
          .select("id")
          .single();

        if (error) throw new Error(error.message);
      }

      setEditor(null);
      setLoading(true);
      await loadApplications();
    } catch (error) {
      setMutationError(
        error instanceof Error ? error.message : "The application could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication(application: Application) {
    if (
      !window.confirm(
        `Delete the ${application.role} application at ${application.company}?`,
      )
    ) {
      return;
    }

    setDeletingId(application.id);
    setMutationError("");

    try {
      const { data, error } = await backend
        .from("applications")
        .delete()
        .eq("id", application.id)
        .select("id");

      if (error) throw new Error(error.message);
      if (!data?.length) {
        throw new Error("That application was not found or is no longer available.");
      }

      setLoading(true);
      await loadApplications();
    } catch (error) {
      setMutationError(
        error instanceof Error
          ? error.message
          : "The application could not be deleted.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function changeApplicationStatus(
    application: Application,
    status: ApplicationStatus,
  ) {
    if (status === application.status || movingId !== null) return;

    setMovingId(application.id);
    setMutationError("");
    setApplications((current) =>
      current.map((item) =>
        item.id === application.id ? { ...item, status } : item,
      ),
    );

    try {
      const { error } = await backend
        .from("applications")
        .update({ status })
        .eq("id", application.id)
        .select("id")
        .single();

      if (error) throw new Error(error.message);
      await loadApplications();
    } catch (error) {
      setApplications((current) =>
        current.map((item) =>
          item.id === application.id
            ? { ...item, status: application.status }
            : item,
        ),
      );
      setMutationError(
        error instanceof Error
          ? error.message
          : "The application status could not be updated.",
      );
    } finally {
      setMovingId(null);
    }
  }

  async function markAsFollowedUp(application: Application) {
    if (followingUpId !== null) return;

    setFollowingUpId(application.id);
    setMutationError("");
    try {
      const { error } = await backend
        .from("applications")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", application.id)
        .select("id")
        .single();

      if (error) throw new Error(error.message);
      await loadApplications();
    } catch (error) {
      setMutationError(
        error instanceof Error ? error.message : "The follow-up could not be saved.",
      );
    } finally {
      setFollowingUpId(null);
    }
  }

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow">YOUR JOB SEARCH</div>
          <h1>
            Welcome, {name} <span>✦</span>
          </h1>
          <p>A clear view of your applications and what comes next.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => {
            setMutationError("");
            setEditor({ mode: "add" });
          }}
          type="button"
        >
          <span aria-hidden="true">＋</span> Add application
        </button>
      </section>

      {mutationError && !editor && (
        <div className="data-error" role="alert">
          <span>{mutationError}</span>
          <button onClick={() => setMutationError("")} type="button">
            Dismiss
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Application statistics">
        <StatCard
          label="Total applications"
          value={loading ? "—" : String(applications.length)}
          detail={loading ? "Loading your applications" : "In your tracker"}
          tone="lavender"
          icon="▣"
        />
        <StatCard
          label="In progress"
          value={loading ? "—" : String(inProgress)}
          detail="Applied, review, interview or offer"
          tone="peach"
          icon="◷"
        />
        <StatCard
          label="Interviews"
          value={loading ? "—" : String(interviewCount)}
          detail="Applications at interview stage"
          tone="mint"
          icon="✳"
        />
        <StatCard
          label="Response rate"
          value={loading ? "—" : `${responseRate}%`}
          detail={`${respondedCount} responses from ${applications.length} applications`}
          tone="blue-tint"
          icon="↗"
        />
      </section>

      <section className="follow-up-panel" aria-labelledby="follow-up-title">
        <div className="follow-up-heading">
          <div>
            <h2 id="follow-up-title">Follow up today</h2>
            <p>Applications in progress with no update in 7 days.</p>
          </div>
          <span className="application-count">
            {loading ? "Loading…" : `${followUpApplications.length} to follow up`}
          </span>
        </div>
        {loading ? (
          <p className="follow-up-empty">Loading your applications…</p>
        ) : loadError ? (
          <p className="follow-up-empty">Follow-up reminders are unavailable until applications load.</p>
        ) : followUpApplications.length === 0 ? (
          <p className="follow-up-empty">You’re all caught up. No applications need a follow-up.</p>
        ) : (
          <ul className="follow-up-list">
            {followUpApplications.map((application) => (
              <li className="follow-up-item" key={application.id}>
                <div className="follow-up-details">
                  <strong>{application.company}</strong>
                  <span>{application.role}</span>
                  <span className={`status ${statusClass(application.status)}`}>
                    <i aria-hidden="true" />{application.status}
                  </span>
                </div>
                <button
                  className="follow-up-button"
                  disabled={followingUpId !== null}
                  onClick={() => void markAsFollowedUp(application)}
                  type="button"
                >
                  {followingUpId === application.id ? "Saving…" : "Mark as followed up"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="applications-panel" id="applications">
        <div className="panel-heading">
          <div>
            <h2>Recent applications</h2>
            <p>Keep up with your latest opportunities.</p>
          </div>
          <span className="application-count">
            {loading ? "Loading…" : `${applications.length} total`}
          </span>
        </div>
        <div className="view-tabs" role="group" aria-label="Application view">
          <button
            aria-pressed={viewMode === "list"}
            className={viewMode === "list" ? "view-tab active" : "view-tab"}
            id="application-list-tab"
            onClick={() => {
              setViewMode("list");
              window.history.replaceState(null, "", "#applications");
            }}
            type="button"
          >
            List
          </button>
          <button
            aria-pressed={viewMode === "board"}
            className={viewMode === "board" ? "view-tab active" : "view-tab"}
            id="application-board-tab"
            onClick={() => {
              setViewMode("board");
              window.history.replaceState(null, "", "#board");
            }}
            type="button"
          >
            Board
          </button>
        </div>

        {viewMode === "board" ? (
          <div
            aria-label="Applications by status board"
            id="application-board-panel"
            role="region"
          >
            <p className="board-instructions">Drag an application between columns, or use its status selector to move it.</p>
            {loading ? (
              <div className="board-loading" aria-live="polite">
                <span className="loading-spinner" /> Loading your board…
              </div>
            ) : loadError ? (
              <div className="data-error data-load-error" role="alert">
                <span>{loadError}</span>
                <button onClick={() => {
                  setLoading(true);
                  void loadApplications();
                }} type="button">Try again</button>
              </div>
            ) : (
              <ApplicationBoard
                applications={applications}
                busyId={movingId}
                onStatusChange={(application, status) => {
                  void changeApplicationStatus(application, status);
                }}
              />
            )}
          </div>
        ) : (
          <div
            aria-label="Applications list"
            id="application-list-panel"
            role="region"
          >
        <div className="table-tools">
          <label className="table-search">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m20 20-4.4-4.4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z" />
            </svg>
            <input
              aria-label="Search applications"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search applications..."
              value={search}
            />
            <kbd>⌘ K</kbd>
          </label>
          <label className="filter-select-wrap">
            <span className="filter-symbol" aria-hidden="true">≡</span>
            <select
              aria-label="Filter by status"
              onChange={(event) =>
                setStatusFilter(event.target.value as ApplicationStatus | "All")
              }
              value={statusFilter}
            >
              <option value="All">All statuses</option>
              {applicationStatuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
          <label className="sort-control">Sort
            <select aria-label="Sort applications" onChange={(event) => setSortOrder(event.target.value)} value={sortOrder}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="company-asc">Company A to Z</option>
              <option value="company-desc">Company Z to A</option>
            </select>
          </label>
        </div>

        {loadError && (
          <div className="data-error data-load-error" role="alert">
            <span>{loadError}</span>
            <button onClick={() => {
              setLoading(true);
              void loadApplications();
            }} type="button">
              Try again
            </button>
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>COMPANY</th>
                <th>ROLE</th>
                <th>DATE APPLIED</th>
                <th>STATUS</th>
                <th>NOTES</th>
                <th><span className="visually-hidden">ACTIONS</span></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="table-message" colSpan={6} aria-live="polite">
                    <span className="loading-spinner" /> Loading your applications…
                  </td>
                </tr>
              ) : !loadError && visibleApplications.length === 0 ? (
                <tr>
                  <td className="table-message" colSpan={6}>
                    <div className="empty-state">
                      <span className="empty-icon">✦</span>
                      <strong>{applications.length ? "No matching applications" : "Your tracker is ready"}</strong>
                      <span>
                        {applications.length
                          ? "Try another search or status filter."
                          : "Add your first application to start keeping track."}
                      </span>
                      {applications.length === 0 && (
                        <button
                          className="empty-add-button"
                          onClick={() => setEditor({ mode: "add" })}
                          type="button"
                        >
                          Add your first application
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                visibleApplications.map((application) => (
                  <tr key={application.id}>
                    <td>
                      <div className="company-cell">
                        <span className={`company-logo ${logoTone(application.company)}`}>
                          {initials(application.company)}
                        </span>
                        <strong>{application.company}</strong>
                      </div>
                    </td>
                    <td className="role-cell">{application.role}</td>
                    <td className="date-cell">{formatDate(application.applied_date)}</td>
                    <td>
                      <span className={`status ${statusClass(application.status)}`}>
                        <i />{application.status}
                      </span>
                    </td>
                    <td className="notes-cell" title={application.notes ?? ""}>
                      {application.notes || "—"}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          aria-label={`Edit ${application.company} application`}
                          className="row-action edit-action"
                          onClick={() => {
                            setMutationError("");
                            setEditor({ mode: "edit", application });
                          }}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          aria-label={`Delete ${application.company} application`}
                          className="row-action delete-action"
                          disabled={deletingId === application.id}
                          onClick={() => void deleteApplication(application)}
                          type="button"
                        >
                          {deletingId === application.id ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && !loadError && applications.length > 0 && (
          <div className="table-footer">
            <span>
              Showing <strong>{visibleApplications.length}</strong> of{" "}
              <strong>{applications.length}</strong> applications
            </span>
          </div>
        )}
          </div>
        )}
      </section>

      {editor && (
        <ApplicationEditor
          key={editor.mode === "edit" ? editor.application.id : "new"}
          application={editor.mode === "edit" ? editor.application : undefined}
          error={mutationError}
          onClose={() => {
            if (!saving) {
              setEditor(null);
              setMutationError("");
            }
          }}
          onSubmit={saveApplication}
          saving={saving}
        />
      )}
    </>
  );
}

function StatCard({
  label,
  value,
  detail,
  tone,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  tone: string;
  icon: string;
}) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <div className="stat-number">{value}</div>
      <div className="stat-foot stat-detail">{detail}</div>
      <div className="stat-accent" aria-hidden="true" />
    </article>
  );
}

function ApplicationEditor({
  application,
  error,
  onClose,
  onSubmit,
  saving,
}: {
  application?: Application;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  saving: boolean;
}) {
  const initial = application
    ? {
        company: application.company,
        role: application.role,
        applied_date: application.applied_date,
        status: application.status,
        notes: application.notes ?? "",
      }
    : emptyFields;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        aria-labelledby="application-editor-title"
        aria-modal="true"
        className="application-modal"
        role="dialog"
      >
        <div className="modal-heading">
          <div>
            <div className="auth-eyebrow">APPLICATION DETAILS</div>
            <h2 id="application-editor-title">
              {application ? "Edit application" : "Add application"}
            </h2>
          </div>
          <button
            aria-label="Close application form"
            className="modal-close"
            disabled={saving}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <form className="application-form" onSubmit={onSubmit}>
          <label>
            Company
            <input autoFocus maxLength={200} name="company" required defaultValue={initial.company} />
          </label>
          <label>
            Job role
            <input maxLength={200} name="role" required defaultValue={initial.role} />
          </label>
          <div className="form-row">
            <label>
              Applied date
              <input name="applied_date" required type="date" defaultValue={initial.applied_date} />
            </label>
            <label>
              Status
              <select name="status" defaultValue={initial.status}>
                {applicationStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Notes <span>(optional)</span>
            <textarea maxLength={5000} name="notes" rows={4} defaultValue={initial.notes ?? ""} />
          </label>
          {error && <p className="auth-message auth-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="cancel-button" disabled={saving} onClick={onClose} type="button">
              Cancel
            </button>
            <button className="primary-button" disabled={saving} type="submit">
              {saving ? "Saving…" : application ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function logoTone(company: string) {
  const tones = ["violet", "blue", "orange", "ink", "black"];
  const value = Array.from(company).reduce((total, char) => total + char.charCodeAt(0), 0);
  return tones[value % tones.length];
}
