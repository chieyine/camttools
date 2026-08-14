import { useRef, useState } from "react";
import { parseProfilePack, starterAccountingProfile, type ProfilePack } from "@camttools/camt-profiles";
import { clearProfiles, deleteProfile, listProfiles, saveProfile } from "../profile-store";

const starterJson = JSON.stringify(starterAccountingProfile, null, 2);

function downloadProfile(profile: ProfilePack) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2) + "\n"], { type: "application/json" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${profile.id}.profile.json`; anchor.click(); URL.revokeObjectURL(url);
}

export function ProfilesView() {
  const input = useRef<HTMLInputElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [profiles, setProfiles] = useState<readonly ProfilePack[]>([]);
  const [draft, setDraft] = useState(starterJson);
  const [status, setStatus] = useState("Local storage is off.");
  async function refresh() { setProfiles(await listProfiles()); }
  async function optIn() { setEnabled(true); await refresh(); setStatus("Opt-in local profile storage is enabled in this browser."); }
  async function saveDraft() { const parsed = parseProfilePack(draft); if (!parsed.ok) { setStatus(`Not saved: ${parsed.errors.join(", ")}`); return; } await saveProfile(parsed.profile); await refresh(); setStatus(`Saved ${parsed.profile.id} locally.`); }
  async function importFile(file: File) { const text = await file.text(); const parsed = parseProfilePack(text); if (!parsed.ok) { setStatus(`Import rejected: ${parsed.errors.join(", ")}`); return; } setDraft(JSON.stringify(parsed.profile, null, 2)); await saveProfile(parsed.profile); await refresh(); setStatus(`Imported ${parsed.profile.id}.`); }
  return <div className="view-stack"><section className="card"><p className="eyebrow">Opt-in browser storage</p><h3>Profile pack manager</h3><p className="hint">Profiles contain mapping rules and evidence metadata, never statement rows by default. They stay in this browser’s IndexedDB, have no server sync, and can be exported as validated versioned JSON.</p>{enabled ? <><button type="button" onClick={() => input.current?.click()}>Import profile JSON</button><input className="visually-hidden" ref={input} type="file" accept="application/json,.json" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void importFile(file); }} /><button className="danger-button" type="button" onClick={async () => { await clearProfiles(); await refresh(); setStatus("All local profiles cleared."); }}>Clear all local profiles</button></> : <button type="button" onClick={() => void optIn()}>Enable local profile storage</button>}<p aria-live="polite">{status}</p></section>
    {enabled ? <><section className="card"><p className="eyebrow">Validated JSON editor</p><h3>Mapping template</h3><label htmlFor="profile-json">Profile pack JSON</label><textarea className="profile-editor" id="profile-json" rows={18} value={draft} spellCheck={false} onChange={(event) => setDraft(event.currentTarget.value)} /><button type="button" onClick={() => void saveDraft()}>Validate and save locally</button><p className="warning-copy">A saved template is not evidence that a bank, ERP, or accounting product accepts the mapping. Add dated evidence only after an authorised test.</p></section><section className="card"><h3>Saved local profiles</h3>{profiles.length === 0 ? <p className="empty">No local profiles saved.</p> : <ul className="profile-list">{profiles.map((profile) => <li key={profile.id}><div><strong>{profile.name}</strong><span>{profile.id} · {profile.version} · {profile.type}</span></div><button type="button" onClick={() => downloadProfile(profile)}>Export</button><button type="button" onClick={async () => { await deleteProfile(profile.id); await refresh(); }}>Delete</button></li>)}</ul>}</section></> : null}
  </div>;
}
