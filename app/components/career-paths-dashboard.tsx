"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { backend } from "../lib/backend-client";
import { careerPaths, skillOptions } from "../lib/career-paths";

type AddRole = { id: string; title: string } | null;

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function CareerPathsDashboard() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [addRole, setAddRole] = useState<AddRole>(null);
  const [company, setCompany] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const loadProgress = useCallback(async () => {
    try {
      const [{ data: profileData, error: profileError }, { data: progressData, error: progressError }] = await Promise.all([
        backend.from("profiles").select("skills").limit(1),
        backend.from("career_path_progress").select("selected_skills,completed_steps").limit(1),
      ]);
      if (profileError) throw new Error(profileError.message);
      if (progressError) throw new Error(progressError.message);
      const profile = profileData?.[0];
      const progress = progressData?.[0];
      setSelectedSkills(profile ? profile.skills ?? [] : progress?.selected_skills ?? []);
      setCompletedSteps(progress?.completed_steps ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Your career path progress could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadProgress);
  }, [loadProgress]);

  const persist = useCallback((skills: string[], steps: string[]) => {
    setSaving(true);
    setError("");
    saveQueue.current = saveQueue.current
      .catch(() => undefined)
      .then(async () => {
        const { error: progressSaveError } = await backend.from("career_path_progress").upsert(
          { selected_skills: skills, completed_steps: steps, updated_at: new Date().toISOString() },
          { onConflict: "user_id" },
        );
        if (progressSaveError) throw new Error(progressSaveError.message);
      })
      .catch((saveError: unknown) => {
        setError(saveError instanceof Error ? saveError.message : "Your progress could not be saved.");
      })
      .finally(() => setSaving(false));
  }, []);

  function toggleStep(stepId: string) {
    const next = completedSteps.includes(stepId)
      ? completedSteps.filter((item) => item !== stepId)
      : [...completedSteps, stepId];
    setCompletedSteps(next);
    persist(selectedSkills, next);
  }

  const recommendations = useMemo(() => careerPaths
    .map((path) => {
      const have = path.skills.filter((skill) => selectedSkills.includes(skill));
      const missing = path.skills.filter((skill) => !selectedSkills.includes(skill));
      return { ...path, have, missing, score: have.length / path.skills.length };
    })
    .filter((path) => selectedSkills.length === 0 || path.have.length > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)), [selectedSkills]);

  async function addApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!addRole) return;
    setAdding(true);
    setAddError("");
    const { error: insertError } = await backend.from("applications").insert({
      company: company.trim(),
      role: addRole.title,
      applied_date: today(),
      status: "Applied",
      notes: "Added from Career paths.",
    });
    if (insertError) {
      setAddError(insertError.message);
    } else {
      setAddRole(null);
      setCompany("");
    }
    setAdding(false);
  }

  return (
    <>
      <section className="career-welcome">
        <div>
          <div className="eyebrow">YOUR NEXT STEP</div>
          <h1>Career paths <span>✦</span></h1>
          <p>See roles that match your profile and a practical plan for what to learn next.</p>
        </div>
        <span className="career-save-state" aria-live="polite">{loading ? "Loading…" : saving ? "Saving progress…" : "Progress saves automatically"}</span>
      </section>

      {error && <div className="data-error" role="alert"><span>{error}</span><button type="button" onClick={() => setError("")}>Dismiss</button></div>}

      <section className="career-skills-panel" aria-labelledby="career-skills-title">
        <div className="career-section-heading">
          <div><h2 id="career-skills-title">Skills from your profile</h2><p>Update your skills in one place; role matches use them automatically.</p></div>
          <Link className="follow-up-button" href="/profile">Edit profile skills</Link>
        </div>
        {selectedSkills.length ? <div className="career-tags">{skillOptions.filter((skill) => selectedSkills.includes(skill)).map((skill) => <span className="career-tag have" key={skill}>{skill}</span>)}</div> : <p className="career-empty">No skills selected yet. Add skills to your profile to see your closest matches.</p>}
      </section>

      <section className="career-results" aria-labelledby="career-results-title">
        <div className="career-section-heading">
          <div><h2 id="career-results-title">Matching roles</h2><p>Roles are ranked by how many required skills you already have.</p></div>
          <span className="application-count">{recommendations.length} roles</span>
        </div>
        {selectedSkills.length === 0 && <p className="career-empty">Choose one or more skills to see your closest matches. You can still explore every roadmap below.</p>}
        <div className="career-role-list">
          {recommendations.map((path) => {
            const done = path.roadmap.filter((step) => completedSteps.includes(`${path.id}:${step.id}`)).length;
            return (
              <article className="career-role-card" key={path.id}>
                <div className="career-role-top">
                  <div><h3>{path.title}</h3><p>{path.summary}</p></div>
                  <div className="career-role-actions">
                    {selectedSkills.length > 0 && <span className="career-match-score">{path.have.length}/{path.skills.length} skills match</span>}
                    <button className="follow-up-button" onClick={() => { setAddRole({ id: path.id, title: path.title }); setAddError(""); }} type="button">Add to applications</button>
                  </div>
                </div>
                <div className="career-skill-columns">
                  <div><h4>You have</h4><div className="career-tags">{path.have.length ? path.have.map((skill) => <span className="career-tag have" key={skill}>{skill}</span>) : <span className="career-muted">Select skills to see matches</span>}</div></div>
                  <div><h4>Skills to build</h4><div className="career-tags">{path.missing.length ? path.missing.map((skill) => <span className="career-tag missing" key={skill}>{skill}</span>) : <span className="career-tag have">All role skills selected</span>}</div></div>
                </div>
                <div className="career-roadmap-heading"><h4>Learning roadmap</h4><span>{done} of {path.roadmap.length} complete</span></div>
                <ol className="career-roadmap">
                  {path.roadmap.map((step, index) => {
                    const key = `${path.id}:${step.id}`;
                    const checked = completedSteps.includes(key);
                    return <li className={checked ? "career-roadmap-step complete" : "career-roadmap-step"} key={step.id}>
                      <label><input checked={checked} disabled={loading} onChange={() => toggleStep(key)} type="checkbox" /><span className="career-step-copy"><strong>{index + 1}. {step.title}</strong><small>{step.detail}</small></span></label>
                    </li>;
                  })}
                </ol>
              </article>
            );
          })}
        </div>
      </section>

      {addRole && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !adding) setAddRole(null); }}>
        <section aria-labelledby="career-add-title" aria-modal="true" className="application-modal" role="dialog">
          <div className="modal-heading"><div><div className="auth-eyebrow">NEW APPLICATION</div><h2 id="career-add-title">Add {addRole.title}</h2></div><button aria-label="Close" className="modal-close" disabled={adding} onClick={() => setAddRole(null)} type="button">×</button></div>
          <form className="application-form" onSubmit={(event) => void addApplication(event)}>
            <label>Company<input autoFocus maxLength={200} onChange={(event) => setCompany(event.target.value)} required value={company} /></label>
            <p className="career-add-note">We’ll add this as an Applied application dated today. You can update the details later.</p>
            {addError && <p className="auth-message auth-error" role="alert">{addError}</p>}
            <div className="modal-actions"><button className="cancel-button" disabled={adding} onClick={() => setAddRole(null)} type="button">Cancel</button><button className="primary-button" disabled={adding} type="submit">{adding ? "Adding…" : "Add application"}</button></div>
          </form>
        </section>
      </div>}
    </>
  );
}
