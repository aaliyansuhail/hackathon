import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function VitalsForm() {
  const navigate = useNavigate();
  const [systolicBp, setSystolicBp] = useState('');
  const [diastolicBp, setDiastolicBp] = useState('');
  const [bloodSugarLevel, setBloodSugarLevel] = useState('');
  const [bloodSugarCondition, setBloodSugarCondition] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [oxygenRate, setOxygenRate] = useState('');
  const [feeling, setFeeling] = useState('');
  const [description, setDescription] = useState('');
  const [vitalDate, setVitalDate] = useState('');
  const [vitalTime, setVitalTime] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await axios.post('http://localhost:5000/api/vitals', {
        systolicBp: systolicBp ? Number(systolicBp) : undefined,
        diastolicBp: diastolicBp ? Number(diastolicBp) : undefined,
        bloodSugarLevel: bloodSugarLevel ? Number(bloodSugarLevel) : undefined,
        bloodSugarCondition,
        weight: weight ? Number(weight) : undefined,
        height: height ? Number(height) : undefined,
        heartRate: heartRate ? Number(heartRate) : undefined,
        oxygenRate: oxygenRate ? Number(oxygenRate) : undefined,
        feeling,
        description
      }, { withCredentials: true });
      navigate('/dashboard');
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '40px auto', padding: 24 }}>
      <h2>Add Vitals</h2>
      {error && <div style={{ color: 'crimson', marginBottom: 12 }}>{error}</div>}
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>BP</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label>Systolic BP</label>
              <input type="number" value={systolicBp} onChange={e => setSystolicBp(e.target.value)} placeholder="e.g. 120" style={{ width: '100%', padding: 8, marginTop: 4 }} />
            </div>
            <div>
              <label>Diastolic BP</label>
              <input type="number" value={diastolicBp} onChange={e => setDiastolicBp(e.target.value)} placeholder="e.g. 80" style={{ width: '100%', padding: 8, marginTop: 4 }} />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>Blood Sugar</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label>Blood Sugar Level</label>
              <input type="number" value={bloodSugarLevel} onChange={e => setBloodSugarLevel(e.target.value)} placeholder="mg/dL" style={{ width: '100%', padding: 8, marginTop: 4 }} />
            </div>
            <div>
              <label>Condition</label>
              <select value={bloodSugarCondition} onChange={e => setBloodSugarCondition(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 4 }}>
                <option value="">Select...</option>
                <option value="fasting">Fasting</option>
                <option value="after_2_hours">Ate 2 hours ago</option>
                <option value="just_ate">Just ate now</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>Weight and Height</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label>Weight</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="kg" style={{ width: '100%', padding: 8, marginTop: 4 }} />
            </div>
            <div>
              <label>Height (ft)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="ft" style={{ width: '100%', padding: 8, marginTop: 4 }} />
            </div>
          </div>
        </div>

        <></>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>Heart Rate</h3>
          <input type="number" value={heartRate} onChange={e => setHeartRate(e.target.value)} placeholder="bpm" style={{ width: '100%', padding: 8, marginTop: 4 }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>Oxygen Rate</h3>
          <input type="number" value={oxygenRate} onChange={e => setOxygenRate(e.target.value)} placeholder="%" style={{ width: '100%', padding: 8, marginTop: 4 }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>How do you feel?</h3>
          <input value={feeling} onChange={e => setFeeling(e.target.value)} placeholder="e.g. Good, Tired" style={{ width: '100%', padding: 8, marginTop: 4 }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '8px 0' }}>Description (optional notes)</h3>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Optional notes" style={{ width: '100%', padding: 8, marginTop: 4 }} />
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Vitals'}</button>
        </div>
      </form>
    </div>
  );
}
