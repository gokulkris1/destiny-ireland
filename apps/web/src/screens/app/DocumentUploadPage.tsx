import { useDropzone } from 'react-dropzone';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, ChevronLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useUploadDocument } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';

const DOC_TYPES = [
  { value: '10th', label: '10th marksheet' },
  { value: '12th', label: '12th marksheet' },
  { value: 'ug_year1', label: 'UG Year 1' },
  { value: 'ug_year2', label: 'UG Year 2' },
  { value: 'ug_year3', label: 'UG Year 3' },
  { value: 'ug_consolidated', label: 'UG Consolidated transcript' },
  { value: 'pg', label: 'PG Transcript' },
  { value: 'english_test', label: 'IELTS / TOEFL / PTE' },
  { value: 'work_exp', label: 'Work experience letter' },
];

export default function DocumentUploadPage() {
  const upload = useUploadDocument();
  const [docType, setDocType] = useState('');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
    onDrop: (files) => {
      if (!docType) { toast.error('Choose a document type first'); return; }
      const file = files[0];
      if (file) upload.mutate({ file, docType });
    },
  });

  return (
    <div className="p-4">
      <Link to="/app/profile" className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</Link>
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Upload document</h1>
      <p className="text-sm text-text-secondary mb-4">We extract GPA, board, and year automatically with Document AI.</p>

      <Card className="mb-4">
        <Select label="Document type" value={docType} onChange={(e) => setDocType(e.target.value)} options={DOC_TYPES} />

        <div
          {...getRootProps()}
          className={`mt-3 border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragActive ? 'border-primary bg-primary-light' : 'border-border bg-bg'}`}
        >
          <input {...getInputProps()} />
          <Upload size={32} className="text-primary mx-auto mb-2" />
          <p className="text-sm font-semibold text-dark">{isDragActive ? 'Drop the file here' : 'Drag & drop or click to upload'}</p>
          <p className="text-xs text-text-light mt-1">PDF / JPG / PNG · max 10MB</p>
        </div>

        {upload.isPending && <p className="text-sm text-primary mt-3 text-center">Uploading…</p>}
      </Card>

      <Card className="bg-info-light border-info">
        <p className="text-xs text-info">
          ⚡ After upload, we run OCR + grade normalisation. You'll see your updated profile score in 30–60s.
        </p>
      </Card>
    </div>
  );
}
