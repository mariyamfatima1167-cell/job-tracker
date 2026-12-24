"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { backend } from "../lib/backend-client";
import { skillOptions } from "../lib/career-paths";
import type { ProfileProject, UserProfile } from "../lib/application-types";

const emptyProject: ProfileProject = { title: "", description: "", url: "" };

function safeHttpUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function ProfileDashboard({ initialName, setup = false }: { initialName: string; setup?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState(initialName);
  const [headline, setHeadline] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [projects, setProjects] = useState<ProfileProject[]>([]);

  const loadProfile = useCallback(async () => {
    try {
      const { data, error: loadError } = await backend.from("profiles").select("*").limit(1);
      if (loadError) {
        setError(loadError.message);
      } else {
        const profile = data?.[0] as UserProfile | undefined;
        if (profile) {
          setName(profile.name || initialName);
          setHeadline(profile.headline);
          setEducation(profile.education);
          setSkills(profile.skills ?? []);
          setPortfolioUrl(profile.portfolio_url);
          setGithubUrl(profile.github_url);
          setLinkedinUrl(profile.linkedin_url);
          setProjects(profile.projects ?? []);
        }
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Your profile could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [initialName]);

  useEffect(() => { void Promise.resolve().then(loadProfile); }, [loadProfile]);

  function toggleSkill(skill: string) {
    setSkills((current) => current.includes(skill) ? current.filter((item) => item !== skill) : [...current, skill]);
    setSaved(false);
  }

  function updateProject(index: number, field: keyof ProfileProject, value: string) {
    setProjects((current) => current.map((project, itemIndex) => itemIndex === index ? { ...project, [field]: value } : project));
    setSaved(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const links = [portfolioUrl, githubUrl, linkedinUrl, ...projects.map((project) => project.url)];
    if (links.some((link) => !safeHttpUrl(link))) {
      setError("Each link must start with http:// or https://.");
      return;
    }
    if (projects.some((project) => !project.title.trim())) {
      setError("Give each project a title, or remove the empty project.");
      return;
    }

    setSaving(true);
    try {
      const { error: saveError } = await backend.from("profiles").upsert({
        name: name.trim(),
        headline: headline.trim(),
        education: education.trim(),
        skills,
        portfolio_url: portfolioUrl.trim(),
        github_url: githubUrl.trim(),
        linkedin_url: linkedinUrl.trim(),
        projects: projects.map((project) => ({ ...project, title: project.title.trim(), description: project.description.trim(), url: project.url.trim() })),
        setup_skipped: false,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (saveError) throw new Error(saveError.message);

      if (setup) {
        router.replace("/");
        router.refresh();
      } else {
        setSaved(true);
        router.refresh();
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Your profile could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function skipSetup() {
    setSaving(true);
    setError("");
    try {
      const { error: skipError } = await backend.from("profiles").upsert({
        name: initialName,
        setup_skipped: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (skipError) throw new Error(skipError.message);
      router.replace("/");
      router.refresh();
    } catch (skipError) {
      setError(skipError instanceof Error ? skipError.message : "Profile setup could not be skipped. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={setup ? "profile-editor setup-editor" : "profile-editor"}>
      <header className="profile-editor-heading">
        <div>
          <div className="eyebrow">{setup ? "LET’S GET YOU STARTED" : "YOUR DETAILS"}</div>
          <h1>{setup ? "Set up your profile" : "My profile"}</h1>
          <p>{setup ? "Add the details you’d like to keep together. You can change them any time." : "Your profile is private. Only you can view and update it."}</p>
        </div>
        {setup && <button className="profile-skip-link setup-inline-skip" disabled={saving} onClick={() => void skipSetup()} type="button">Skip for now</button>}
      </header>

      {error && <div className="data-error" role="alert"><span>{error}</span><button onClick={() => setError("")} type="button">Dismiss</button></div>}
      {saved && <p className="profile-saved" role="status">Profile saved.</p>}

      <form className="profile-form" onSubmit={(event) => void saveProfile(event)}>
        <fieldset disabled={loading || saving}>
          <legend>About you</legend>
          <div className="profile-form-grid">
            <label>Name<input maxLength={160} onChange={(event) => { setName(event.target.value); setSaved(false); }} required value={name} /></label>
            <label>Headline<input maxLength={200} onChange={(event) => { setHeadline(event.target.value); setSaved(false); }} placeholder="e.g. Junior frontend developer" value={headline} /></label>
            <label className="profile-wide">Education<input maxLength={300} onChange={(event) => { setEducation(event.target.value); setSaved(false); }} placeholder="School, degree, or relevant training" value={education} /></label>
          </div>
        </fieldset>

        <fieldset disabled={loading || saving}>
          <legend>Skills</legend>
          <p className="profile-field-help">These same skills are used to match roles on Career paths.</p>
          <div className="profile-skill-grid">{skillOptions.map((skill) => <label className={`career-skill${skills.includes(skill) ? " selected" : ""}`} key={skill}><input checked={skills.includes(skill)} onChange={() => toggleSkill(skill)} type="checkbox" /><span>{skill}</span></label>)}</div>
        </fieldset>

        <fieldset disabled={loading || saving}>
          <legend>Links</legend>
          <p className="profile-field-help">Links must start with http:// or https://.</p>
          <div className="profile-form-grid">
            <label>Portfolio<input onChange={(event) => { setPortfolioUrl(event.target.value); setSaved(false); }} placeholder="https://example.com" value={portfolioUrl} /></label>
            <label>GitHub<input onChange={(event) => { setGithubUrl(event.target.value); setSaved(false); }} placeholder="https://github.com/you" value={githubUrl} /></label>
            <label>LinkedIn<input onChange={(event) => { setLinkedinUrl(event.target.value); setSaved(false); }} placeholder="https://linkedin.com/in/you" value={linkedinUrl} /></label>
          </div>
        </fieldset>

        <fieldset disabled={loading || saving}>
          <legend>Projects <span className="profile-legend-hint">(up to 5)</span></legend>
          <div className="profile-project-list">
            {projects.map((project, index) => <div className="profile-project-editor" key={index}>
              <div className="profile-project-title"><strong>Project {index + 1}</strong><button className="row-action delete-action" onClick={() => { setProjects((current) => current.filter((_, itemIndex) => itemIndex !== index)); setSaved(false); }} type="button">Remove</button></div>
              <div className="profile-form-grid">
                <label>Title<input maxLength={160} onChange={(event) => updateProject(index, "title", event.target.value)} required value={project.title} /></label>
                <label>Project link<input onChange={(event) => updateProject(index, "url", event.target.value)} placeholder="https://..." value={project.url} /></label>
                <label className="profile-wide">Short description<textarea maxLength={700} onChange={(event) => updateProject(index, "description", event.target.value)} rows={2} value={project.description} /></label>
              </div>
            </div>)}
          </div>
          {projects.length < 5 && <button className="profile-add-project" onClick={() => { setProjects((current) => [...current, { ...emptyProject }]); setSaved(false); }} type="button">+ Add project</button>}
        </fieldset>

        <div className="profile-form-actions"><span>{loading ? "Loading profile…" : "Changes are private to your account."}</span><button className="primary-button" disabled={loading || saving} type="submit">{saving ? "Saving…" : setup ? "Save and continue" : "Save profile"}</button></div>
      </form>
    </section>
  );
}
