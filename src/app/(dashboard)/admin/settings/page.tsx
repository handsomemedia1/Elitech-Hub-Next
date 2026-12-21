'use client';

import React, { useEffect, useState } from 'react';
import { Save, Globe, Calendar } from '@/components/icons';
import styles from './settings.module.css';

import { CLASS_DATES_KEY, DEFAULT_CLASS_DATES, readClassDates, toClassStart, type ClassDates } from '@/lib/cohort';
import { fetchSiteSettingAction, saveClassDatesAction } from './actions';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  
  const [dates, setDates] = useState<ClassDates>(DEFAULT_CLASS_DATES);

  useEffect(() => {
    fetchSiteSettingAction(CLASS_DATES_KEY)
      .then(({ data }) => setDates(readClassDates(data?.setting_value)))
      .finally(() => setLoading(false));
  }, []);

  const change = (update: Partial<ClassDates>) => setDates((d) => ({ ...d, ...update }));

  const handleSave = async () => {
    setSaving(true);
    setSuccess('');
    const { success: saved, error } = await saveClassDatesAction(dates).catch(() => ({ success: false, error: 'Please try again.' }));
    setSaving(false);
    if (saved) {
      setSuccess('Saved. The website now shows the new dates.');
      setTimeout(() => setSuccess(''), 5000);
    } else {
      alert(`Error saving settings: ${error}`);
    }
  };

  const start = toClassStart(dates.date);
  const professional = toClassStart(dates.professionalDate);

  if (loading) return <div className={styles.container}>Loading settings...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Platform Settings</h1>
        <p className={styles.subtitle}>Manage global configuration and platform details</p>
      </header>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2><Calendar size={18} /> Class Dates</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.formGroup}>
            <label htmlFor="class-date">Next start date: 6-week and 8-week classes</label>
            <input id="class-date" type="date" className={styles.input} value={dates.date} onChange={(e) => change({ date: e.target.value })} />
            <p className={styles.preview}>{start ? `The website says: ${start.longLabel}` : dates.date ? 'This date has passed, so the website shows no date.' : 'No date set, so the website shows no date.'}</p>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="seats-6">Seats in the 6-week class</label>
            <input id="seats-6" type="number" min={0} max={500} className={styles.input} value={dates.seats} onChange={(e) => change({ seats: Number(e.target.value) })} />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="seats-8">Seats in the 8-week class</label>
            <input id="seats-8" type="number" min={0} max={500} className={styles.input} value={dates.aiSecuritySeats} onChange={(e) => change({ aiSecuritySeats: Number(e.target.value) })} />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="professional-date">Next start date: 16-week programme (leave empty if not decided)</label>
            <input id="professional-date" type="date" className={styles.input} value={dates.professionalDate} onChange={(e) => change({ professionalDate: e.target.value })} />
            <p className={styles.preview}>{professional ? `The website says: ${professional.longLabel}` : 'The website shows no date for the 16-week programme.'}</p>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2><Globe size={18} /> General Information</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.formGroup}>
            <label>Platform Name</label>
            <input type="text" className={styles.input} defaultValue="Elitech Hub" />
          </div>
          <div className={styles.formGroup}>
            <label>Support Email</label>
            <input type="email" className={styles.input} defaultValue="info@elitechub.com" />
          </div>
        </div>
      </div>

      <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
        <Save size={18} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
      {success && <p style={{ color: '#10b981', marginTop: '1rem' }}>{success}</p>}
    </div>
  );
}
