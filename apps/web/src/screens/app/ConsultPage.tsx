import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, ChevronLeft } from 'lucide-react';
import { ConsultationBookingSchema, type ConsultationBookingInput, CONTACT } from '@destiny/shared';
import { useConsultationSlots, useBookConsultation } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/EmptyState';

export default function ConsultPage() {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [booked, setBooked] = useState(false);
  const { data: slots, isLoading, isError: slotsError } = useConsultationSlots(date);
  const book = useBookConsultation();

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ConsultationBookingInput>({
    resolver: zodResolver(ConsultationBookingSchema),
    defaultValues: { date, type: 'video' },
  });

  const dateField = register('date');

  if (booked) {
    return (
      <div className="p-4 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <span className="text-5xl mb-4">🎉</span>
        <h2 className="font-heading text-2xl font-bold text-dark mb-2">Consultation booked!</h2>
        <p className="text-sm text-text-secondary mb-6">You'll get a confirmation shortly. Our counsellor will contact you on the day.</p>
        <Button onClick={() => { setBooked(false); reset({ date, type: 'video' }); }}>Book another</Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</button>
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Book a free consultation</h1>
      <p className="text-sm text-text-secondary mb-4">30 minutes 1-on-1 with a Destiny Ireland counsellor.</p>

      <Card className="mb-3 border-gold/50 bg-gold-light">
        <p className="text-xs text-text-secondary mb-1">Need deeper support than a basic consult?</p>
        <p className="text-sm font-semibold text-dark mb-2">Compare Free vs Pro vs Done-With-You plans.</p>
        <Link to="/pricing"><Button size="sm" variant="outline">View plans</Button></Link>
      </Card>

      <Card className="mb-3 bg-primary-light border-primary-light2">
        <p className="text-sm text-primary"><strong>✓ Free</strong> · No commitment · Video / phone / WhatsApp</p>
      </Card>

      <Card>
        <form onSubmit={handleSubmit((d) => book.mutate(d, { onSuccess: () => setBooked(true) }))}>
          <Input
            label="Date"
            type="date"
            {...dateField}
            onChange={(e) => {
              dateField.onChange(e);
              setDate(e.target.value);
              setValue('date', e.target.value, { shouldValidate: true });
            }}
            min={today}
            error={errors.date?.message}
          />

          <label className="block text-xs font-semibold text-text-secondary mb-1">Time slot</label>
          {isLoading ? <LoadingSpinner /> : slotsError ? (
            <p className="text-xs text-error mb-3">Could not load slots. Try a different date.</p>
          ) : !slots?.length ? (
            <p className="text-xs text-text-secondary mb-3 bg-bg rounded-lg p-3">No slots available on this date — try another day.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1.5 mb-3 max-h-48 overflow-y-auto">
              {slots.map((s) => (
                <label key={s.time} className={`text-xs p-2 rounded-lg text-center cursor-pointer border ${s.available ? 'border-border bg-white' : 'border-border bg-gray-100 text-text-light cursor-not-allowed'}`}>
                  <input type="radio" value={s.time} {...register('time')} disabled={!s.available} className="hidden peer" />
                  <span className="peer-checked:text-primary peer-checked:font-bold">{s.time}</span>
                </label>
              ))}
            </div>
          )}
          {errors.time && <p className="text-xs text-error mb-2">Pick a time</p>}

          <Select label="Type" {...register('type')} options={[
            { value: 'video', label: '📹 Video (Google Meet)' },
            { value: 'phone', label: '📞 Phone' },
            { value: 'whatsapp', label: '💬 WhatsApp' },
          ]} />

          <Button type="submit" fullWidth loading={book.isPending}>
            <Calendar size={16} /> Book consultation
          </Button>
        </form>
      </Card>

      <div className="mt-4 text-center text-xs text-text-secondary">
        Or WhatsApp us directly:{' '}
        <a href={`https://wa.me/${CONTACT.whatsappIN.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="text-primary font-semibold">India</a>
        {' · '}
        <a href={`https://wa.me/${CONTACT.whatsappIE.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="text-primary font-semibold">Ireland</a>
      </div>
    </div>
  );
}
