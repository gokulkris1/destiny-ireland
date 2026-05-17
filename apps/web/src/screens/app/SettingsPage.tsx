import { useNavigate } from 'react-router-dom';
import { LogOut, Globe, FileText, Mail, Phone } from 'lucide-react';
import { CONTACT } from '@destiny/shared';
import { signOut } from '../../utils/supabase';
import { useAuthStore } from '../../store';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  async function handleLogout() {
    await signOut();
    logout();
    navigate('/auth/login', { replace: true });
  }

  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-4">Settings</h1>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">About Destiny Ireland</h3>
        <p className="text-sm text-text-secondary mb-2">11 years of expertise · 700+ Indian students placed · 95% visa success.</p>
        <div className="space-y-1 text-sm">
          <a href={CONTACT.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary"><Globe size={14} /> destinyireland.in</a>
          <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 text-primary"><Mail size={14} /> {CONTACT.email}</a>
          <a href={`tel:${CONTACT.whatsappIN}`} className="flex items-center gap-2 text-primary"><Phone size={14} /> {CONTACT.whatsappIN}</a>
        </div>
      </Card>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">Legal</h3>
        <ul className="text-sm space-y-1.5">
          <li><a href="#" className="flex items-center gap-2 text-text-secondary"><FileText size={14} /> Privacy policy</a></li>
          <li><a href="#" className="flex items-center gap-2 text-text-secondary"><FileText size={14} /> Terms of service</a></li>
        </ul>
      </Card>

      <Button fullWidth variant="outline" onClick={handleLogout}>
        <LogOut size={16} /> Log out
      </Button>
    </div>
  );
}
