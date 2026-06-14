import React, { useEffect, useMemo, useState } from "react";
import "./Index.css";
import { getRecentPosts, getSingleProfile, normalizeDeSoHandle } from "../services/deso";
import { getSettings, saveSettings, SUPPORTED_APPS } from "../services/settings";

const tabs = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

const defaultHandle = "waverlyapp";

function openExternal(url) {
  if (typeof chrome !== "undefined" && chrome.tabs) {
    chrome.tabs.create({ url });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

function AppLink({ app, path = "" }) {
  return `${app.baseUrl}${path}`;
}

function Index() {
  const [activeTab, setActiveTab] = useState("home");
  const [settings, setSettings] = useState(() => getSettings());
  const [handle, setHandle] = useState(settings.defaultHandle || defaultHandle);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [detectedLinks, setDetectedLinks] = useState([]);
  const [status, setStatus] = useState({ state: "loading", message: "Loading DeSo data…" });

  const preferredApp = useMemo(
    () => SUPPORTED_APPS.find((app) => app.id === settings.preferredApp) || SUPPORTED_APPS[0],
    [settings.preferredApp]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setStatus({ state: "loading", message: "Fetching the latest public DeSo profile and posts." });
      try {
        const cleanHandle = normalizeDeSoHandle(handle) || defaultHandle;
        const [profileResult, postResult] = await Promise.all([
          getSingleProfile(cleanHandle),
          getRecentPosts(cleanHandle),
        ]);
        if (cancelled) return;
        setProfile(profileResult);
        setPosts(postResult);
        setStatus({ state: "ready", message: "" });
      } catch (error) {
        if (cancelled) return;
        setStatus({
          state: "error",
          message: error.message || "Unable to reach DeSo right now. Try again later.",
        });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  useEffect(() => {
    if (typeof chrome === "undefined" || !chrome.tabs) return;
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab?.id) return;
      chrome.tabs.sendMessage(tab.id, { type: "WAVERLY_SCAN_PAGE" }, (response) => {
        if (!chrome.runtime.lastError && response?.links) setDetectedLinks(response.links);
      });
    });
  }, []);

  function updateSettings(nextSettings) {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  }

  return (
    <main className="waverly-shell">
      <header className="hero-card">
        <div className="brand-row">
          <div className="brand-mark">W</div>
          <div>
            <p className="eyebrow">DeSo companion</p>
            <h1>Waverly</h1>
          </div>
        </div>
        <p className="hero-copy">
          Browse profiles, recent posts, and quick actions without embedding another app.
        </p>
      </header>

      <nav className="tab-bar" aria-label="Waverly sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "home" && (
        <section className="panel-stack">
          {status.state === "loading" && <StateCard title="Loading" body={status.message} />}
          {status.state === "error" && <StateCard title="Could not load DeSo" body={status.message} tone="error" />}
          {status.state === "ready" && profile && (
            <ProfileCard profile={profile} preferredApp={preferredApp} />
          )}

          <section className="card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Recent posts</p>
                <h2>@{normalizeDeSoHandle(handle) || defaultHandle}</h2>
              </div>
              <button className="ghost-button" type="button" onClick={() => setHandle(handle)}>
                Refresh
              </button>
            </div>
            {posts.length === 0 && status.state === "ready" ? (
              <EmptyState message="No recent posts returned for this profile." />
            ) : (
              <div className="post-list">
                {posts.map((post) => (
                  <article className="post-card" key={post.PostHashHex}>
                    <p>{post.Body || "Untitled DeSo post"}</p>
                    <button
                      type="button"
                      onClick={() => openExternal(AppLink({ app: preferredApp, path: `/posts/${post.PostHashHex}` }))}
                    >
                      Open in {preferredApp.name}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <p className="eyebrow">This page</p>
            <h2>Detected DeSo links</h2>
            {detectedLinks.length ? (
              <div className="link-list">
                {detectedLinks.map((link) => (
                  <button key={link} type="button" onClick={() => openExternal(link)}>{link}</button>
                ))}
              </div>
            ) : (
              <EmptyState message="No DeSo links detected on the active tab yet." />
            )}
          </section>
        </section>
      )}

      {activeTab === "profile" && (
        <section className="card">
          <p className="eyebrow">Profile lookup</p>
          <h2>Find a DeSo profile</h2>
          <label className="input-label" htmlFor="handle">Username or public key</label>
          <div className="lookup-row">
            <input id="handle" value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="waverlyapp" />
            <button type="button" onClick={() => setActiveTab("home")}>View</button>
          </div>
          <p className="helper-text">Public read-only lookup. Waverly does not ask for seed phrases or private keys.</p>
        </section>
      )}

      {activeTab === "settings" && (
        <section className="card">
          <p className="eyebrow">Settings</p>
          <h2>Preferred app</h2>
          <div className="app-grid">
            {SUPPORTED_APPS.map((app) => (
              <button
                type="button"
                key={app.id}
                className={settings.preferredApp === app.id ? "selected" : ""}
                onClick={() => updateSettings({ ...settings, preferredApp: app.id })}
              >
                <strong>{app.name}</strong>
                <span>{app.baseUrl.replace("https://", "")}</span>
              </button>
            ))}
          </div>
          <label className="input-label" htmlFor="defaultHandle">Default profile</label>
          <input
            id="defaultHandle"
            value={settings.defaultHandle}
            onChange={(event) => updateSettings({ ...settings, defaultHandle: event.target.value })}
            onBlur={() => setHandle(settings.defaultHandle || defaultHandle)}
          />
        </section>
      )}
    </main>
  );
}

function ProfileCard({ profile, preferredApp }) {
  const username = profile.Username || profile.PublicKeyBase58Check;
  return (
    <section className="profile-card">
      <img src={profile.ExtraData?.LargeProfilePicURL || `https://node.deso.org/api/v0/get-single-profile-picture/${profile.PublicKeyBase58Check}`} alt="" />
      <div>
        <p className="eyebrow">Featured profile</p>
        <h2>@{username}</h2>
        <p>{profile.Description || "No bio available."}</p>
        <button type="button" onClick={() => openExternal(AppLink({ app: preferredApp, path: `/u/${username}` }))}>
          Open in {preferredApp.name}
        </button>
      </div>
    </section>
  );
}

function StateCard({ title, body, tone = "info" }) {
  return <section className={`state-card ${tone}`}><strong>{title}</strong><span>{body}</span></section>;
}

function EmptyState({ message }) {
  return <div className="empty-state">{message}</div>;
}

export default Index;
