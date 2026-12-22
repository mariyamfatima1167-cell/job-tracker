"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import {
  applicationStatuses,
  type Application,
  type ApplicationStatus,
} from "../lib/application-types";

type ApplicationBoardProps = {
  applications: Application[];
  busyId: number | null;
  onStatusChange: (application: Application, status: ApplicationStatus) => void;
};

export function ApplicationBoard({
  applications,
  busyId,
  onStatusChange,
}: ApplicationBoardProps) {
  const [draggedId, setDraggedId] = useState<number | null>(null);

  function handleDragStart(event: DragEvent<HTMLElement>, id: number) {
    setDraggedId(id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(id));
  }

  function handleDrop(event: DragEvent<HTMLElement>, status: ApplicationStatus) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("text/plain");
    const id = rawId ? Number(rawId) : draggedId;
    const application = applications.find((item) => item.id === id);

    if (application && application.status !== status) {
      onStatusChange(application, status);
    }

    setDraggedId(null);
  }

  return (
    <div className="kanban-scroll" aria-label="Applications by status">
      <div className="kanban-board">
        {applicationStatuses.map((status) => {
          const laneApplications = applications.filter(
            (application) => application.status === status,
          );

          return (
            <section
              aria-label={`${status}, ${laneApplications.length} applications`}
              className={`kanban-column ${draggedId !== null ? "drop-ready" : ""}`}
              key={status}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
              }}
              onDrop={(event) => handleDrop(event, status)}
            >
              <header className="kanban-column-heading">
                <span className={`kanban-status-dot ${status.toLowerCase().replaceAll(" ", "-")}`} />
                <h3>{status}</h3>
                <span className="kanban-count">{laneApplications.length}</span>
              </header>
              <div className="kanban-card-list">
                {laneApplications.length === 0 ? (
                  <div className="kanban-empty">Drop an application here</div>
                ) : (
                  laneApplications.map((application) => (
                    <article
                      aria-label={`${application.company}, ${application.role}, ${application.status}`}
                      className={`kanban-card ${draggedId === application.id ? "is-dragging" : ""}`}
                      draggable={busyId === null}
                      key={application.id}
                      onDragEnd={() => setDraggedId(null)}
                      onDragStart={(event) => handleDragStart(event, application.id)}
                    >
                      <div className="kanban-card-company">
                        <span className="kanban-card-grip" aria-hidden="true">⠿</span>
                        <strong>{application.company}</strong>
                      </div>
                      <p className="kanban-card-role">{application.role}</p>
                      <div className="kanban-card-date">Applied {application.applied_date}</div>
                      {application.notes && (
                        <p className="kanban-card-notes">{application.notes}</p>
                      )}
                      <label className="kanban-move-control">
                        Move to
                        <select
                          aria-label={`Move ${application.company}, ${application.role}, to status`}
                          disabled={busyId !== null}
                          onChange={(event) =>
                            onStatusChange(
                              application,
                              event.target.value as ApplicationStatus,
                            )
                          }
                          value={application.status}
                        >
                          {applicationStatuses.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                        {busyId === application.id && <span aria-live="polite">Saving…</span>}
                      </label>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
