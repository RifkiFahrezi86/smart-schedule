// app/dashboard/settings/page.tsx
import { requireAuth } from "@/app/lib/auth";
import { getPreferences } from "@/app/lib/db";
import { updatePreferences } from "@/app/lib/actions";
import Header from "@/app/ui/Header";

export default async function SettingsPage() {
  const userId = await requireAuth();
  const preferences = await getPreferences(userId);

  return (
    <div className="page">
      <Header title="Settings" />

      <div className="content-box">
        <h2 className="box-title">Study Preferences</h2>
        <p className="box-subtitle">
          Configure your study schedule preferences for optimal time management
        </p>

        <form action={updatePreferences} className="settings-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="study_hours_per_day">
                Target Study Hours Per Day
              </label>
              <input
                type="number"
                id="study_hours_per_day"
                name="study_hours_per_day"
                defaultValue={preferences.study_hours_per_day}
                min="1"
                max="12"
                step="0.5"
                required
              />
              <small>Recommended: 4-6 hours</small>
            </div>

            <div className="form-group">
              <label htmlFor="break_duration">
                Break Duration (minutes)
              </label>
              <input
                type="number"
                id="break_duration"
                name="break_duration"
                defaultValue={preferences.break_duration}
                min="5"
                max="30"
                step="5"
                required
              />
              <small>Recommended: 10-15 minutes</small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="productive_start_hour">
                Productive Hours Start
              </label>
              <select
                id="productive_start_hour"
                name="productive_start_hour"
                defaultValue={preferences.productive_start_hour}
                required
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}:00
                  </option>
                ))}
              </select>
              <small>When you usually start studying</small>
            </div>

            <div className="form-group">
              <label htmlFor="productive_end_hour">
                Productive Hours End
              </label>
              <select
                id="productive_end_hour"
                name="productive_end_hour"
                defaultValue={preferences.productive_end_hour}
                required
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}:00
                  </option>
                ))}
              </select>
              <small>When you usually stop studying</small>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="study_session_duration">
              Study Session Duration (minutes)
            </label>
            <input
              type="number"
              id="study_session_duration"
              name="study_session_duration"
              defaultValue={preferences.study_session_duration}
              min="30"
              max="120"
              step="15"
              required
            />
            <small>Recommended: 50-60 minutes (Pomodoro: 25-50 minutes)</small>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}