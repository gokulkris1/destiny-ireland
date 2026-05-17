import { useState, useEffect } from 'react';
import type { StudentProfile } from '@destiny/shared';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Upload, FileText, Trash2, ChevronRight } from 'lucide-react';
import { useProfile, useUpdateProfile, useDocuments, useRecomputeEligibility } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { ProgressBar } from '../../components/ui/MatchBar';
import { LoadingSpinner } from '../../components/ui/EmptyState';

export default function ProfilePage() {
  const { data: profileData, isLoading } = useProfile();
  const { data: docs } = useDocuments();
  const update = useUpdateProfile();
  const recompute = useRecomputeEligibility();
  const [edit, setEdit] = useState(false);

  // API returns a merged User + StudentProfile shape
  type ProfileData = StudentProfile & {
    email?: string; phone?: string; name?: string;
    currentLevel?: string; targetLevel?: string; targetYear?: number;
    budgetMin?: number; budgetMax?: number;
  };
  const profile = profileData as ProfileData | undefined;
  const { register, handleSubmit, reset } = useForm<ProfileData>({ defaultValues: profile ?? {} as ProfileData });

  useEffect(() => {
    if (profile) reset(profile);
  }, [profile, reset]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-4">Your profile</h1>

      <Card className="mb-4 bg-primary text-white border-0">
        <p className="text-xs opacity-90">Profile completeness</p>
        <p className="font-heading text-3xl font-bold mb-1.5">{profile?.profileScore ?? 0}%</p>
        <div className="bg-white/20 h-2 rounded-full overflow-hidden">
          <div className="bg-gold h-full" style={{ width: `${profile?.profileScore ?? 0}%` }} />
        </div>
      </Card>

      <Card className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading font-bold text-dark">Personal info</h2>
          <button onClick={() => { setEdit(!edit); reset(profile ?? {}); }} className="text-xs text-primary font-semibold">{edit ? 'Cancel' : 'Edit'}</button>
        </div>
        {!edit ? (
          <dl className="text-sm space-y-1.5">
            <div className="flex justify-between"><dt className="text-text-secondary">Email</dt><dd className="font-semibold">{profile?.email}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">Phone</dt><dd>{profile?.phone ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">Current level</dt><dd>{profile?.currentLevel ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">Target level</dt><dd>{profile?.targetLevel ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">Target year</dt><dd>{profile?.targetYear ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">GPA (normalised)</dt><dd>{profile?.normalisedGpa?.toFixed(2) ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">English score</dt><dd>{profile?.englishOverall ?? '—'} ({profile?.englishScoreType ?? '—'})</dd></div>
            <div className="flex justify-between"><dt className="text-text-secondary">Work experience</dt><dd>{profile?.workExperienceMonths ?? 0}mo</dd></div>
          </dl>
        ) : (
          <form onSubmit={handleSubmit((data) => update.mutate(data, { onSuccess: () => setEdit(false) }))}>
            <Input label="Phone" {...register('phone')} />
            <Select label="Current level" {...register('currentLevel')} options={[
              { value: '10th', label: '10th' }, { value: '12th', label: '12th' }, { value: 'UG', label: 'UG' }, { value: 'PG', label: 'PG' }, { value: 'Working', label: 'Working' },
            ]} />
            <Select label="Target level" {...register('targetLevel')} options={[
              { value: 'UG', label: 'UG' }, { value: 'PG', label: 'PG' }, { value: 'PhD', label: 'PhD' },
            ]} />
            <Input label="Target year" type="number" {...register('targetYear', { valueAsNumber: true })} />
            <Input label="Budget max (EUR/yr)" type="number" {...register('budgetMax', { valueAsNumber: true })} />
            <Button type="submit" fullWidth loading={update.isPending}>Save</Button>
          </form>
        )}
      </Card>

      <Card className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading font-bold text-dark">Documents ({docs?.length ?? 0})</h2>
          <Link to="/app/profile/upload" className="text-xs text-primary font-semibold">Upload</Link>
        </div>
        {!docs?.length ? (
          <p className="text-sm text-text-secondary">No documents uploaded yet.</p>
        ) : (
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-2 text-sm">
                <FileText size={16} className="text-primary" />
                <span className="flex-1">{d.docType}</span>
                <span className={`text-xs ${d.uploadStatus === 'complete' ? 'text-primary' : d.uploadStatus === 'failed' ? 'text-error' : 'text-gold'}`}>{d.uploadStatus}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Button fullWidth variant="outline" loading={recompute.isPending} onClick={() => recompute.mutate()}>
        Recompute eligibility <ChevronRight size={16} />
      </Button>
    </div>
  );
}
