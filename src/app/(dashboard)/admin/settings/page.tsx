'use client';

import React, { useEffect, useState } from 'react';
import { Save, Globe, Calendar } from '@/components/icons';
import styles from './settings.module.css';

import { fetchSiteSettingAction, upsertSiteSettingAction } from './actions';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  
  // Cohort state
  const [cohortMonth, setCohortMonth] = useState('');
  const [cohortSeats, setCohortSeats] = useState('10');

  const fetchSettings = async () => {
    setLoading(true);
    const { data } = await fetchSiteSettingAction('elitechub_cohort');

    if (data && data.setting_value) {
      setCohortMonth(data.setting_value.month || '');
      setCohortSeats(data.setting_value.seats || '10');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSuccess('');
    const newValue = { month: cohortMonth, seats: cohortSeats, year: cohortMonth.match(/20\d{2}/)?.[0] || '' };
    
    const { success: saved, error } = await upsertSiteSettingAction('elitechub_cohort', newValue);

    setSaving(false);
    if (saved) {
      setSuccess('Settings saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      alert(`Error saving settings: ${error}`);
    }
  };

  if (loading) return <div className={styles.container}>Loading settings...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Platform Settings</h1>
        <p className={styles.subtitle}>Manage global configuration and platform details</p>
      </header>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2><Calendar size={18} /> Cohort Configuration</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.formGroup}>
            <label>Next start date for the 6-week and 8-week classes, with day and year (e.g., January 30 2027). Shown on the homepage, course and apply pages within an hour, and hidden once it passes.</label>
            <input 
              type="text" 
              className={styles.input} 
              value={cohortMonth}
              onChange={(e) => setCohortMonth(e.target.value)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Seats Available (6-week class)</label>
            <input 
              type="text" 
              className={styles.input} 
              value={cohortSeats}
              onChange={(e) => setCohortSeats(e.target.value)}
            />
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