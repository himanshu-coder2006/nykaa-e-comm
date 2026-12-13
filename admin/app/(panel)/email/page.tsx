'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  ArrowLeft, ArrowRight, Clock, Download, Envelope, Plus, RefreshCw, Star, Trash2,
} from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminApi } from '@/lib/adminApi';
import { formatDate, PageHeader, Panel, StatusPill, EmptyRow } from '@/components/admin/ui';
import { toast } from '@/store/useToast';
import { cx } from '@/lib/format';
import EmailWordEditor from '@/components/admin/EmailWordEditor';

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

interface Subscriber {
  _id: string;
  email: string;
  name: string;
  phone?: string;
  status: string;
  isUnsubscribed?: boolean;
  tags?: string[];
  segment?: string;
  source?: string;
  subscribedAt?: string;
  unsubscribedAt?: string;
}

interface Campaign {
  _id: string;
  name: string;
  subject: string;
  previewText?: string;
  toEmails?: string[];
  html?: string;
  layout?: string;
  status: string;
  deliveredCount?: number;
  sendMode?: string;
  scheduledAt?: string;
  sentAt?: string;
  createdAt?: string;
  createdBy?: string;
  stats?: {
    total?: number;
    sent?: number;
    failed?: number;
    opened?: number;
    clicked?: number;
    unsubscribed?: number;
  };
}

interface CampaignStats {
  id: string;
  name: string;
  subject: string;
  status: string;
  total: number;
  sent: number;
  failed: number;
  opened: number;
  clicked: number;
  unsubscribed: number;
  openRate: number;
  clickRate: number;
  lastError: string;
  sentAt?: string;
  scheduledAt?: string;
}

/* ------------------------------------------------------------------ */
/* Branded email template (absolute https URLs for images)            */
/* ------------------------------------------------------------------ */

const BRANDED_TEMPLATE = [
  '<div style="font-family:Arial,Helvetica,sans-serif;background:#f5f5f5;margin:0;padding:0">',
  '  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">',
  '    <tr><td align="center" style="padding:20px 0">',
  '      <table class="email-main" role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background:#ffffff;width:100%;max-width:600px">',
  '        <!-- Header -->',
  '        <tr>',
  '          <td align="left" style="padding:24px 32px;border-bottom:1px solid #eee">',
  '            <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#111111">Reflect Fashion</div>',
  '            <div style="font-size:12px;color:#6b6b6b;letter-spacing:0.08em;text-transform:uppercase;margin-top:4px">Monochrome streetwear</div>',
  '          </td>',
  '        </tr>',
  '        <!-- Info strip -->',
  '        <tr>',
  '          <td align="center" style="padding:12px 32px;background:#fafafa;border-bottom:1px solid #eee;font-size:11px;color:#6b6b6b;letter-spacing:0.06em;text-transform:uppercase">',
  '            <span style="margin:0 12px">Secure checkout</span>',
  '            <span style="margin:0 12px">GST billing</span>',
  '            <span style="margin:0 12px">Bulk order support</span>',
  '          </td>',
  '        </tr>',
  '        <!-- Body -->',
  '        <tr>',
  '          <td align="left" style="padding:32px;color:#1a1a1a;font-size:15px;line-height:1.6">',
  '            {{content}}',
  '          </td>',
  '        </tr>',
  '        <!-- Footer -->',
  '        <tr>',
  '          <td align="left" style="padding:32px;border-top:1px solid #eee;background:#fafafa">',
  '            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">',
  '              <tr>',
  '                <td class="email-mobile-stack" width="33%" align="left" style="font-size:12px;color:#6b6b6b;padding-right:16px">',
  '                  <div style="font-weight:600;color:#111111;margin-bottom:8px">Shop Online</div>',
  '                  <div style="color:#111111;text-decoration:none">reflect.example.com</div>',
  '                </td>',
  '                <td class="email-mobile-stack" width="33%" align="left" style="font-size:12px;color:#6b6b6b;padding-right:16px">',
  '                  <div style="font-weight:600;color:#111111;margin-bottom:8px">Track Orders</div>',
  '                  <div style="color:#111111;text-decoration:none">Order tracking</div>',
  '                </td>',
  '                <td class="email-mobile-stack" width="33%" align="left" style="font-size:12px;color:#6b6b6b">',
  '                  <div style="font-weight:600;color:#111111;margin-bottom:8px">Contact Us</div>',
  '                  <div style="color:#111111;text-decoration:none">support@reflect.example.com</div>',
  '                </td>',
  '              </tr>',
  '            </table>',
  '            <div style="margin-top:20px;border-top:1px solid #eee;padding-top:16px;font-size:11px;color:#999;text-align:center">',
  '              <div style="margin-bottom:8px">Follow us</div>',
  '              <span style="margin:0 6px">@reflect_fashion</span> &bull;',
  '              <span style="margin:0 6px">+91 98765 43210</span> &bull;',
  '              WhatsApp: +91 98765 43210',
  '              <div style="margin-top:12px">© 2026 Reflect Fashion. All rights reserved.</div>',
  '              <div style="margin-top:8px">',
  '                <a href="{{unsubscribe_url}}" style="color:#6b6b6b;text-decoration:underline;font-size:11px">Unsubscribe</a>',
  '              </div>',
  '            </div>',
  '          </td>',
  '        </tr>',
  '      </table>',
  '    </td></tr>',
  '  </table>',
  '</div>',
].join('\n');

const RESPONSIVE_EMAIL_STYLES = 'img{max-width:100%;height:auto}@media only screen and (max-width:620px){.email-main{width:100%!important}.email-mobile-stack{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important}}';
const prepareEmailHtml = (html: string, layout: 'branded' | 'blank') =>
  layout === 'branded' ? `<style type="text/css">${RESPONSIVE_EMAIL_STYLES}</style>${html}` : html;
const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const parseEmailAddresses = (value: string) => Array.from(new Set(
  value.split(/[,\s;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean)
));

const makeBrandedEmail = (content: string) => BRANDED_TEMPLATE.replace('{{content}}', content);
const STARTER_TEMPLATES = {
  promotion: makeBrandedEmail(
    '<h1 style="font-size:30px;line-height:1.2;color:#111;margin:0 0 14px">A little something for your next look</h1><p style="font-size:15px;line-height:1.7;color:#444;margin:0 0 18px">Discover the latest styles, picked to make everyday dressing feel special.</p><div style="padding:18px;background:#f4f4f4;text-align:center;margin:20px 0"><p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#555;margin:0 0 8px">Limited-time offer</p><p style="font-size:24px;font-weight:700;color:#111;margin:0">Enjoy 20% off your order</p><p style="font-size:12px;color:#666;margin:8px 0 0">Use code <strong>YOURCODE</strong> at checkout</p></div><p style="text-align:center;margin:24px 0"><a href="https://reflect.example.com" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 28px;font-size:12px;font-weight:700;letter-spacing:1px">SHOP THE EDIT</a></p><p style="font-size:13px;color:#666;line-height:1.6">Offer applies to selected styles. Find something you love and make it yours.</p>'
  ),
  arrivals: makeBrandedEmail(
    '<p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#777;margin:0 0 10px">Just landed</p><h1 style="font-size:32px;line-height:1.15;color:#111;margin:0 0 14px">Meet your new favourites</h1><p style="font-size:15px;line-height:1.7;color:#444;margin:0 0 22px">Fresh styles, considered details, and easy pieces made for wherever the day takes you.</p><p style="text-align:center;margin:24px 0"><a href="https://reflect.example.com" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 28px;font-size:12px;font-weight:700;letter-spacing:1px">EXPLORE NEW ARRIVALS</a></p><p style="font-size:13px;color:#666;line-height:1.6">Take a look at the latest collection and find a style that feels like you.</p>'
  ),
  welcome: makeBrandedEmail(
    '<p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#777;margin:0 0 10px">Welcome to Reflect</p><h1 style="font-size:30px;line-height:1.2;color:#111;margin:0 0 14px">Good style starts here</h1><p style="font-size:15px;line-height:1.7;color:#444;margin:0 0 18px">Thanks for being here. We bring together the pieces, labels, and ideas worth making room for.</p><div style="border-top:1px solid #e5e5e5;border-bottom:1px solid #e5e5e5;padding:16px 0;margin:20px 0"><p style="font-size:14px;color:#222;margin:0">Discover new arrivals, explore customer favourites, and get updates on what is next.</p></div><p style="text-align:center;margin:24px 0"><a href="https://reflect.example.com" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 28px;font-size:12px;font-weight:700;letter-spacing:1px">EXPLORE REFLECT</a></p>'
  ),
};
const INITIAL_BRANDED_EMAIL = STARTER_TEMPLATES.promotion;
const INITIAL_BLANK_EMAIL = '<div style="font-family:Arial,sans-serif;padding:24px"><p>Start building your email...</p></div>';

/* ------------------------------------------------------------------ */
/* Email page                                                         */
/* ------------------------------------------------------------------ */

export default function EmailPage() {
  /* ---- Tab state ---- */
  const [tab, setTab] = useState<'compose' | 'subscribers' | 'campaigns'>('compose');

  /* ---- Compose state ---- */
  const [draft, setDraft] = useState({
    name: '',
    subject: '',
    previewText: '',
    html: INITIAL_BRANDED_EMAIL,
    layout: 'branded' as 'branded' | 'blank',
  });
  const [composeLoading, setComposeLoading] = useState(false);
  const [reachableCount, setReachableCount] = useState(0);
  const [emailHtml, setEmailHtml] = useState(INITIAL_BRANDED_EMAIL);
  const [previewHtml, setPreviewHtml] = useState(INITIAL_BRANDED_EMAIL);
  const [showCodeTab, setShowCodeTab] = useState(false);
  const [manualRecipientsInput, setManualRecipientsInput] = useState('');
  const [sendToSubscribers, setSendToSubscribers] = useState(true);
  const [testRecipient, setTestRecipient] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [previewWidth, setPreviewWidth] = useState<'desktop' | 'laptop' | 'tablet' | 'mobile'>('desktop');
  const [previewScale, setPreviewScale] = useState(1);
  const [editorVersion, setEditorVersion] = useState(0);
  const [sendConfirm, setSendConfirm] = useState<{ id: string; name: string; count: number } | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const previewCanvasWidth = previewWidth === 'desktop' ? 600 : previewWidth === 'laptop' ? 1024 : previewWidth === 'tablet' ? 768 : 375;
  const currentHtml = showCodeTab ? draft.html : emailHtml;
  const manualRecipients = parseEmailAddresses(manualRecipientsInput);
  const invalidRecipients = manualRecipients.filter((email) => !EMAIL_ADDRESS_PATTERN.test(email));
  const recipientCount = (sendToSubscribers ? reachableCount : 0) + manualRecipients.length;
  const canSend = recipientCount > 0 && invalidRecipients.length === 0;

  useEffect(() => {
    const timer = window.setTimeout(() => setPreviewHtml(currentHtml), 180);
    return () => window.clearTimeout(timer);
  }, [currentHtml]);

  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;

    const updateScale = () => {
      setPreviewScale(Math.min(1, container.clientWidth / previewCanvasWidth));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    return () => observer.disconnect();
  }, [previewCanvasWidth]);

  /* ---- Subscribers state ---- */
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [subPagination, setSubPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [subPage, setSubPage] = useState(1);
  const [subSearch, setSubSearch] = useState('');
  const [subStatus, setSubStatus] = useState('');
  const [subLoading, setSubLoading] = useState(true);
  const [subError, setSubError] = useState('');

  /* ---- Campaigns state ---- */
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campPagination, setCampPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [campPage, setCampPage] = useState(1);
  const [campSearch, setCampSearch] = useState('');
  const [campStatus, setCampStatus] = useState('');
  const [campLoading, setCampLoading] = useState(true);
  const [campError, setCampError] = useState('');
  const [campaignDetail, setCampaignDetail] = useState<CampaignStats | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  /* ---- Loaders ---- */
  const loadReachable = useCallback(async () => {
    try {
      const res: any = await adminApi.subscribers({ page: 1, limit: 1, status: 'active' });
      setReachableCount(res.summary?.active || 0);
    } catch { /* best effort */ }
  }, []);

  const loadSubscribers = useCallback(async () => {
    setSubLoading(true);
    setSubError('');
    try {
      const res: any = await adminApi.subscribers({
        page: subPage,
        limit: 20,
        search: subSearch || undefined,
        status: subStatus || undefined,
      });
      setSubscribers(res.data || []);
      setSubPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (e: any) {
      setSubError(e?.message || 'Failed to load subscribers');
      setSubscribers([]);
    } finally {
      setSubLoading(false);
    }
  }, [subPage, subSearch, subStatus]);

  const loadCampaigns = useCallback(async () => {
    setCampLoading(true);
    setCampError('');
    try {
      const res: any = await adminApi.campaigns({
        page: campPage,
        limit: 20,
        q: campSearch || undefined,
        status: campStatus || undefined,
      });
      setCampaigns(res.data || []);
      setCampPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (e: any) {
      setCampError(e?.message || 'Failed to load campaigns');
      setCampaigns([]);
    } finally {
      setCampLoading(false);
    }
  }, [campPage, campSearch, campStatus]);

  useEffect(() => {
    void loadReachable();
    void loadSubscribers();
    void loadCampaigns();
  }, [loadReachable, loadSubscribers, loadCampaigns]);

  /* ---- Compose actions ---- */
  const campaignPayload = (name = draft.name, subject = draft.subject) => ({
    name,
    subject,
    previewText: draft.previewText,
    html: prepareEmailHtml(showCodeTab ? draft.html : emailHtml, draft.layout),
    layout: draft.layout,
    segment: sendToSubscribers ? 'all' : 'specific',
    subscriberIds: [],
    toEmails: manualRecipients,
  });

  const handleSaveDraft = async () => {
    setComposeLoading(true);
    try {
      if (invalidRecipients.length) throw new Error(`Invalid email address: ${invalidRecipients[0]}`);
      const payload = campaignPayload();
      if (!payload.name || !payload.subject) {
        toast('Name and subject are required', 'error');
        return;
      }
      await adminApi.createCampaign(payload);
      toast('Draft saved');
    } catch (e: any) {
      toast(e?.message || 'Save failed', 'error');
    } finally {
      setComposeLoading(false);
    }
  };

  const handleSendTest = async () => {
    const email = (testRecipient.trim() || manualRecipients[0] || '').toLowerCase();
    if (!email || !EMAIL_ADDRESS_PATTERN.test(email)) {
      toast('Enter a valid test email in the Mailings tab', 'error');
      return;
    }
    setComposeLoading(true);
    try {
      const testPayload = campaignPayload(draft.name || 'Test Campaign', draft.subject || 'Test');
      testPayload.segment = 'specific';
      testPayload.toEmails = [];
      const testCampaign = await adminApi.createCampaign(testPayload);
      const campaignId = testCampaign.data?._id;
      if (!campaignId) throw new Error('Could not save campaign for test send');
      const result: any = await adminApi.testCampaign(campaignId, email);
      if (!result.success) throw new Error(result.message || 'Test send failed');
      toast(result.message || `Test email sent to ${email}`);
    } catch (e: any) {
      toast(e?.message || 'Test send failed', 'error');
    } finally {
      setComposeLoading(false);
    }
  };

  const handleSendNow = () => {
    if (!draft.name || !draft.subject) {
      toast('Name and subject are required', 'error');
      return;
    }
    if (invalidRecipients.length) {
      toast(`Invalid email address: ${invalidRecipients[0]}`, 'error');
      return;
    }
    if (!canSend) {
      toast('Select active subscribers or enter at least one valid email address', 'error');
      return;
    }
    setSendConfirm({ id: 'new', name: draft.name, count: recipientCount });
  };

  const handleConfirmSend = async () => {
    if (!sendConfirm) return;
    setComposeLoading(true);
    try {
      let campaignId = sendConfirm.id;
      if (campaignId === 'new') {
        const created = await adminApi.createCampaign(campaignPayload());
        campaignId = created.data?._id || null;
        if (campaignId) setSendConfirm((current) => current ? { ...current, id: campaignId } : current);
      }
      if (!campaignId) throw new Error('No campaign');
      const result: any = await adminApi.sendCampaign(campaignId);
      if (!result.success) throw new Error(result.message || 'Campaign send failed');
      toast(result.message || 'Campaign sent');
      setSendConfirm(null);
      void loadCampaigns();
    } catch (e: any) {
      toast(e?.message || 'Send failed', 'error');
      void loadCampaigns();
    } finally {
      setComposeLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (invalidRecipients.length) {
      toast(`Invalid email address: ${invalidRecipients[0]}`, 'error');
      return;
    }
    if (!canSend) {
      toast('Select subscribers or enter at least one valid email address before scheduling', 'error');
      return;
    }
    const sendAt = new Date(scheduleDate);
    if (!scheduleDate || Number.isNaN(sendAt.getTime()) || sendAt <= new Date()) {
      toast('Choose a future date and time', 'error');
      return;
    }
    setComposeLoading(true);
    try {
      const created = await adminApi.createCampaign(campaignPayload(draft.name || 'Scheduled Campaign', draft.subject || 'Campaign'));
      const campaignId = created.data?._id;
      if (!campaignId) throw new Error('Could not save campaign');
      await adminApi.scheduleCampaign(campaignId, sendAt.toISOString());
      toast('Campaign scheduled');
      setScheduleDate('');
      void loadCampaigns();
    } catch (e: any) {
      toast(e?.message || 'Schedule failed', 'error');
    } finally {
      setComposeLoading(false);
    }
  };

  /* ---- Subscriber actions ---- */
  const handleAddSubscriber = async (email: string, name: string) => {
    try {
      await adminApi.createSubscriber({ email, name });
      toast('Subscriber added');
      await loadSubscribers();
      void loadReachable();
    } catch (e: any) {
      toast(e?.message || 'Add failed', 'error');
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    if (!window.confirm('Delete this subscriber?')) return;
    try {
      await adminApi.deleteSubscriber(id);
      toast('Subscriber deleted');
      await loadSubscribers();
      void loadReachable();
    } catch (e: any) {
      toast(e?.message || 'Delete failed', 'error');
    }
  };

  const handleImport = async (file: File) => {
    try {
      const res: any = await adminApi.importSubscribers(file);
      toast(`Imported: ${res.data?.created} created, ${res.data?.updated} updated`);
      await loadSubscribers();
      void loadReachable();
    } catch (e: any) {
      toast(e?.message || 'Import failed', 'error');
    }
  };

  const handleSync = async () => {
    try {
      const res: any = await adminApi.syncSubscribers();
      toast(`Synced ${res.data?.synced} new subscribers`);
      await loadSubscribers();
      void loadReachable();
    } catch (e: any) {
      toast(e?.message || 'Sync failed', 'error');
    }
  };

  /* ---- Campaign actions ---- */
  const handleDeleteCampaign = async (id: string) => {
    if (!window.confirm('Delete this campaign?')) return;
    try {
      await adminApi.deleteCampaign(id);
      toast('Campaign deleted');
      await loadCampaigns();
    } catch (e: any) {
      toast(e?.message || 'Delete failed', 'error');
    }
  };

  const handleViewStats = async (id: string) => {
    try {
      const res: any = await adminApi.campaignStats(id);
      setCampaignDetail(res.data);
      setDetailOpen(true);
    } catch (e: any) {
      toast(e?.message || 'Failed to load stats', 'error');
    }
  };

  const handleSendCampaign = async (id: string) => {
    try {
      const result: any = await adminApi.sendCampaign(id);
      if (!result.success) throw new Error(result.message || 'Campaign send failed');
      toast(result.message || 'Campaign sent');
      await loadCampaigns();
    } catch (e: any) {
      toast(e?.message || 'Send failed', 'error');
    }
  };

  const handleScheduleCampaign = (id: string) => {
    const sendAt = window.prompt('Schedule for (ISO datetime):');
    if (!sendAt) return;
    (async () => {
      try {
        await adminApi.scheduleCampaign(id, sendAt);
        toast('Campaign scheduled');
        await loadCampaigns();
      } catch (e: any) {
        toast(e?.message || 'Schedule failed', 'error');
      }
    })();
  };

  const handleEditorChange = useCallback((html: string) => {
    setEmailHtml(html);
    setDraft((current) => ({ ...current, html }));
  }, []);

  const handleStarterTemplateChange = (template: keyof typeof STARTER_TEMPLATES) => {
    const html = STARTER_TEMPLATES[template];
    setDraft((current) => ({ ...current, layout: 'branded', html }));
    setEmailHtml(html);
    setEditorVersion((version) => version + 1);
    setShowCodeTab(false);
  };

  const handleLayoutChange = (layout: 'branded' | 'blank') => {
    const html = layout === 'branded' ? INITIAL_BRANDED_EMAIL : INITIAL_BLANK_EMAIL;
    setDraft((current) => ({ ...current, layout, html }));
    setEmailHtml(html);
    setEditorVersion((version) => version + 1);
  };

  /* ------------------------------------------------------------------ */
  /* Tabs                                                               */
  /* ------------------------------------------------------------------ */

  const TabButton = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'border-b-2 px-4 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors',
        active
          ? 'border-ink text-ink'
          : 'border-transparent text-muted hover:text-ink'
      )}
    >
      {label}
    </button>
  );

  const brandedHtml = currentHtml;
  const previewMarkup = previewHtml
    .replace(/\{\{\s*name\s*\}\}/g, 'Customer')
    .replace(/\{\{\s*email\s*\}\}/g, 'customer@example.com')
    .replace(/\{\{\s*unsubscribe_url\s*\}\}/g, '#unsubscribe');
  const previewDocument = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;padding:0;width:100%;}*{box-sizing:border-box;}img{max-width:100%;height:auto;}table[width="600"]{width:100%!important;max-width:600px!important;}@media(max-width:480px){td[width="33%"],td[width="50%"],td[width="70%"],td[width="30%"],td[width="33.33%"]{display:block!important;width:100%!important;padding:8px 0!important;}}</style></head><body>${previewMarkup}</body></html>`;
  const downloadHtml = () => {
    const blob = new Blob([prepareEmailHtml(brandedHtml, draft.layout)], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'campaign.html';
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const ribbonContent = {
    Design: (
      <>
        <label className="flex items-center gap-2 text-xs">
          <span className="font-semibold">Email layout</span>
          <select
            className="h-9 border border-line bg-white px-2 text-xs"
            value={draft.layout}
            onChange={(event) => handleLayoutChange(event.target.value as 'branded' | 'blank')}
          >
            <option value="branded">Branded template</option>
            <option value="blank">Blank email</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs">
          <span className="font-semibold">Starter</span>
          <select
            aria-label="Choose an email starter template"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) handleStarterTemplateChange(event.target.value as keyof typeof STARTER_TEMPLATES);
              event.target.value = '';
            }}
            className="h-9 border border-line bg-white px-2 text-xs"
          >
            <option value="" disabled>Choose template</option>
            <option value="promotion">Promotion</option>
            <option value="arrivals">New arrivals</option>
            <option value="welcome">Welcome email</option>
          </select>
        </label>
      </>
    ),
    Mailings: (
      <div className="grid w-full gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 text-xs md:col-span-2">
          <input
            type="checkbox"
            checked={sendToSubscribers}
            onChange={(event) => setSendToSubscribers(event.target.checked)}
            className="accent-indigo-600"
          />
          <span>Include active subscribers <strong>({reachableCount})</strong></span>
        </label>
        <label className="text-xs md:col-span-2">
          <span className="mb-1 block font-semibold">Additional recipient emails</span>
          <textarea
            value={manualRecipientsInput}
            onChange={(event) => setManualRecipientsInput(event.target.value)}
            rows={3}
            placeholder="name@example.com, another@example.com"
            className="w-full resize-y border border-line bg-white px-3 py-2 text-xs text-[#202124] placeholder:text-[#777] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <span className="mt-1 block text-[11px] text-muted">Separate addresses with commas, spaces, semicolons, or new lines. Duplicate addresses are sent once.</span>
        </label>
        <label className="text-xs">
          <span className="mb-1 block font-semibold">Test email address</span>
          <input
            type="email"
            value={testRecipient}
            onChange={(event) => setTestRecipient(event.target.value)}
            placeholder={manualRecipients[0] || 'you@example.com'}
            className="h-9 w-full border border-line bg-white px-3 text-xs text-[#202124] placeholder:text-[#777] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>
        <div className="self-end text-xs text-muted">
          {invalidRecipients.length > 0
            ? <span className="text-red-700">Invalid address: {invalidRecipients[0]}</span>
            : <span>{recipientCount} target(s) selected</span>}
        </div>
      </div>
    ),
    Review: (
      <span className="text-xs text-muted">
        Subject: {draft.subject.length}/200 characters · {invalidRecipients.length ? `${invalidRecipients.length} invalid recipient(s)` : `${recipientCount} recipient(s) ready`}
      </span>
    ),
    View: (
      <span className="text-xs text-muted">
        Preview canvas: {previewWidth[0].toUpperCase() + previewWidth.slice(1)} · {previewCanvasWidth}px
      </span>
    ),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Marketing"
        title="Email Campaigns"
        description="Create newsletters, manage subscribers, and track campaign performance."
      />

      <div className="flex gap-2 border-b border-line pb-4">
        <TabButton label="Compose & Send" active={tab === 'compose'} onClick={() => setTab('compose')} />
        <TabButton label="Subscribers" active={tab === 'subscribers'} onClick={() => setTab('subscribers')} />
        <TabButton label="Campaign history" active={tab === 'campaigns'} onClick={() => setTab('campaigns')} />
      </div>

      {/* ===================== COMPOSE & SEND ===================== */}
      {tab === 'compose' && (
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]">
          {/* Left: editor */}
          <div className="min-w-0">
            <Panel title="Compose email">
              <div className="p-4 grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="ui-label">Campaign name</span>
                  <Input className="mt-1 w-full" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </label>
                <label className="block">
                  <span className="ui-label">Subject line</span>
                  <Input className="mt-1 w-full" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
                </label>
                <label className="block md:col-span-2">
                  <span className="ui-label">Inbox preview text</span>
                  <Input className="mt-1 w-full" value={draft.previewText} onChange={(e) => setDraft({ ...draft, previewText: e.target.value })} placeholder="Shown in inbox preview" />
                </label>
              </div>
              <div className="p-4 border-t border-line">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
                  <div className="flex items-center gap-2">
                    <span className="ui-label">Editor</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setShowCodeTab(false)} className={cx('px-3 py-1.5 text-[11px] border border-line rounded-btn', !showCodeTab ? 'border-ink bg-ink text-paper' : 'text-muted hover:text-ink')}>
                        Design
                      </button>
                      <button type="button" onClick={() => setShowCodeTab(true)} className={cx('px-3 py-1.5 text-[11px] border border-line rounded-btn', showCodeTab ? 'border-ink bg-ink text-paper' : 'text-muted hover:text-ink')}>
                        HTML
                      </button>
                    </div>
                  </div>
                </div>
                {!showCodeTab ? (
                  <div className="overflow-hidden border border-line">
                    <EmailWordEditor
                      key={`${draft.layout}-${editorVersion}`}
                      initialHtml={emailHtml}
                      onChange={handleEditorChange}
                      onSaveDraft={handleSaveDraft}
                      onDownloadHtml={downloadHtml}
                      ribbonContent={ribbonContent}
                    />
                  </div>
                ) : (
                  <div className="border border-line bg-paper p-4">
                    <textarea
                      className="h-[600px] w-full resize-none bg-paper p-3 font-mono text-xs text-ink focus:outline-none"
                      value={draft.html}
                      onChange={(e) => {
                        setDraft((current) => ({ ...current, html: e.target.value }));
                        setEmailHtml(e.target.value);
                      }}
                    />
                  </div>
                )}
                <div className="mt-3 flex justify-between items-center">
                  <span className="ui-label">Selected recipients</span>
                  <span className="font-mono text-[12px] font-medium">{recipientCount}</span>
                </div>
              </div>
            </Panel>
          </div>

          {/* Right: preview and delivery actions */}
          <aside className="sticky top-4 z-10 min-w-0 self-start max-h-[calc(100vh-2rem)] space-y-4 overflow-y-auto">
            <Panel title="Live preview" action={
              <div className="flex items-center gap-1">
                {([
                  ['desktop', 'Desktop', 600],
                  ['laptop', 'Laptop', 1024],
                  ['tablet', 'Tablet', 768],
                  ['mobile', 'Mobile', 375],
                ] as const).map(([device, label]) => (
                  <button
                    key={device}
                    type="button"
                    onClick={() => setPreviewWidth(device)}
                    className={cx(
                      'border px-2 py-1 text-[10px] font-medium',
                      previewWidth === device ? 'border-ink bg-ink text-paper' : 'border-line text-muted hover:text-ink'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }>
              <div
                ref={previewContainerRef}
                className="min-h-[600px] overflow-hidden bg-mist p-3"
              >
                <div
                  className="mx-auto"
                  style={{
                    width: `${previewCanvasWidth * previewScale}px`,
                    height: `${Math.max(600, 900 * previewScale)}px`,
                  }}
                >
                <iframe
                  title="Campaign email preview"
                  srcDoc={previewDocument}
                  className="block border-0 bg-white"
                  style={{
                    width: `${previewCanvasWidth}px`,
                    height: '900px',
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                  }}
                />
                </div>
              </div>
            </Panel>

            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              <label className="text-xs sm:col-span-2 xl:col-span-1">
                <span className="mb-1 block font-medium text-muted">Schedule date &amp; time</span>
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(event) => setScheduleDate(event.target.value)}
                  className="h-10 w-full border border-line bg-paper px-3 text-xs text-ink"
                />
              </label>
              <Button size="sm" variant="ghost" onClick={handleSendTest} disabled={composeLoading} fullWidth>
                <Envelope className="h-4 w-4 mr-1" /> Send test
              </Button>
              <Button size="sm" variant="primary" onClick={handleSendNow} disabled={composeLoading || !canSend} fullWidth>
                Send now
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void handleSchedule()} disabled={composeLoading || !scheduleDate} fullWidth>
                <Clock className="h-4 w-4 mr-1" /> Schedule
              </Button>
              <Button size="sm" variant="ghost" onClick={() => {
                downloadHtml();
              }} fullWidth>
                <Download className="h-4 w-4 mr-1" /> Download HTML
              </Button>
            </div>

            {sendConfirm && (
              <Panel title="Confirm send">
                <p className="text-[12px] text-muted mb-4">Send <span className="font-medium">{sendConfirm.name}</span> to <span className="font-mono">{sendConfirm.count}</span> selected recipient(s).</p>
                <p className="text-[11px] text-muted mb-6">Duplicate subscriber and manual addresses are deduplicated before delivery.</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setSendConfirm(null)}>Cancel</Button>
                  <Button size="sm" variant="primary" onClick={handleConfirmSend} disabled={composeLoading}>Send now</Button>
                </div>
              </Panel>
            )}
          </aside>
        </div>
      )}

      {/* ===================== SUBSCRIBERS ===================== */}
      {tab === 'subscribers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button size="sm" variant="primary" onClick={() => {
                const email = window.prompt('Subscriber email:');
                if (!email) return;
                const name = window.prompt('Subscriber name:') || '';
                handleAddSubscriber(email, name);
              }}>
                <Plus className="h-4 w-4 mr-1" /> Add subscriber
              </Button>
              <Button size="sm" variant="ghost" onClick={handleSync}>
                <RefreshCw className="h-4 w-4 mr-1" /> Sync from users/orders
              </Button>
            </div>
            <div className="flex gap-2">
              <input type="file" accept=".csv" id="import-csv" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImport(file);
              }} />
              <label htmlFor="import-csv" className="flex items-center gap-2 border border-line px-4 py-2.5 rounded-btn text-[12px] hover:border-ink hover:text-ink transition-colors cursor-pointer">
                <Download className="h-4 w-4 mr-1" /> Import CSV
              </label>
              <a href={adminApi.exportSubscribers()} className="flex items-center gap-2 border border-line px-4 py-2.5 rounded-btn text-[12px] hover:border-ink hover:text-ink transition-colors">
                <Download className="h-4 w-4 mr-1" /> Export CSV
              </a>
            </div>
          </div>

          {subError && <p className="border-l-2 border-ink bg-paper px-4 py-3 text-[12px]">{subError}</p>}

          {subLoading ? (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((k) => <div key={k} className="h-20 animate-pulse rounded bg-mist/40" />)}
            </div>
          ) : subscribers.length === 0 ? (
            <EmptyRow message="No subscribers found." />
          ) : (
            <>
              <div className="border border-line overflow-x-auto">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-mist/60">
                      <th className="ui-label px-5 py-3 font-medium">Email</th>
                      <th className="ui-label px-5 py-3 font-medium">Name</th>
                      <th className="ui-label px-5 py-3 font-medium">Status</th>
                      <th className="ui-label px-5 py-3 font-medium">Source</th>
                      <th className="ui-label px-5 py-3 font-medium">Subscribed</th>
                      <th className="ui-label px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map((s) => (
                      <tr key={s._id} className="border-b border-line/50 hover:bg-mist/40 last:border-0 transition-colors">
                        <td className="px-5 py-4 text-[12px] font-medium">{s.email}</td>
                        <td className="px-5 py-4 text-[12px] text-muted">{s.name || '—'}</td>
                        <td className="px-5 py-4"><StatusPill status={s.status} /></td>
                        <td className="px-5 py-4 text-[12px] text-muted">{s.source || '—'}</td>
                        <td className="px-5 py-4 text-[12px] text-muted">{s.subscribedAt ? formatDate(s.subscribedAt) : '—'}</td>
                        <td className="px-5 py-4 text-right">
                          <Button size="sm" variant="ghost" onClick={() => handleDeleteSubscriber(s._id)}>
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-line pt-4">
                <p className="text-[11px] text-muted">
                  Showing {subscribers.length} of {subPagination.total} subscribers (page {subPage} of {subPagination.pages})
                </p>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" disabled={subPage <= 1 || subLoading} onClick={() => { setSubPage(subPage - 1); void loadSubscribers(); }}>
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Prev
                  </Button>
                  <Button size="sm" variant="ghost" disabled={subPage >= subPagination.pages || subLoading} onClick={() => { setSubPage(subPage + 1); void loadSubscribers(); }}>
                    Next <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}

          <div className="mt-8 border border-line rounded-btn p-6">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-paper/50 mb-4">Search & filter</h3>
            <div className="grid gap-3 md:grid-cols-4">
              <div>
                <label className="block ui-label mb-1">Search by email or name</label>
                <Input className="mt-1 w-full" value={subSearch} onChange={(e) => { setSubSearch(e.target.value); setSubPage(1); void loadSubscribers(); }} />
              </div>
              <div>
                <label className="block ui-label mb-1">Status</label>
                <select className="mt-1 h-11 w-full border border-line px-3 text-[13px] bg-paper" value={subStatus} onChange={(e) => { setSubStatus(e.target.value); setSubPage(1); void loadSubscribers(); }}>
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="unsubscribed">Unsubscribed</option>
                  <option value="bounced">Bounced</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== CAMPAIGN HISTORY ===================== */}
      {tab === 'campaigns' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button size="sm" variant="primary" onClick={() => setTab('compose')}>
                <Plus className="h-4 w-4 mr-1" /> New campaign
              </Button>
            </div>
            <div className="flex gap-2">
              <Input className="w-48" value={campSearch} onChange={(e) => { setCampSearch(e.target.value); setCampPage(1); void loadCampaigns(); }} placeholder="Search name or subject" />
              <select className="h-11 w-32 border border-line px-3 text-[13px] bg-paper" value={campStatus} onChange={(e) => { setCampStatus(e.target.value); setCampPage(1); void loadCampaigns(); }}>
                <option value="">All status</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="sending">Sending</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {campError && <p className="border-l-2 border-ink bg-paper px-4 py-3 text-[12px]">{campError}</p>}

          {campLoading ? (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((k) => <div key={k} className="h-20 animate-pulse rounded bg-mist/40" />)}
            </div>
          ) : campaigns.length === 0 ? (
            <EmptyRow message="No campaigns found." />
          ) : (
            <>
              <div className="overflow-x-auto border border-line">
                <table className="w-full min-w-[900px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-mist/60">
                      <th className="ui-label px-5 py-3 font-medium">Campaign</th>
                      <th className="ui-label px-5 py-3 font-medium">Subject</th>
                      <th className="ui-label px-5 py-3 font-medium">Status</th>
                      <th className="ui-label px-5 py-3 font-medium text-right">Sent</th>
                      <th className="ui-label px-5 py-3 font-medium text-right">Open rate</th>
                      <th className="ui-label px-5 py-3 font-medium text-right">Click rate</th>
                      <th className="ui-label px-5 py-3 font-medium">Date</th>
                      <th className="ui-label px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.map((c) => (
                      <tr key={c._id} className="border-b border-line/50 hover:bg-mist/40 last:border-0 transition-colors">
                        <td className="px-5 py-4 text-[12px] font-medium">{c.name}</td>
                        <td className="px-5 py-4 text-[12px] text-muted">{c.subject}</td>
                        <td className="px-5 py-4"><StatusPill status={c.status} /></td>
                        <td className="px-5 py-4 text-[12px] text-muted text-right">{c.stats?.sent || 0}</td>
                        <td className="px-5 py-4 text-[12px] text-muted text-right">{c.stats?.opened ? +(((c.stats.opened || 0) / (c.stats.sent || 1)) * 100).toFixed(1) : 0}%</td>
                        <td className="px-5 py-4 text-[12px] text-muted text-right">{c.stats?.clicked ? +(((c.stats.clicked || 0) / (c.stats.sent || 1)) * 100).toFixed(1) : 0}%</td>
                        <td className="px-5 py-4 text-[12px] text-muted">{c.createdAt ? formatDate(c.createdAt) : '—'}</td>
                        <td className="px-5 py-4 text-right">
                          <Button size="sm" variant="ghost" onClick={() => handleViewStats(c._id)}>
                            <Star className="h-4 w-4" /> Stats
                          </Button>
                          {c.status === 'draft' && (
                            <Button size="sm" variant="ghost" onClick={() => handleDeleteCampaign(c._id)}>
                              <Trash2 className="h-4 w-4" /> Delete
                            </Button>
                          )}
                          {(c.status === 'draft' || (c.status === 'failed' && !c.deliveredCount)) && (
                            <Button size="sm" variant="ghost" onClick={() => handleSendCampaign(c._id)}>
                              Send
                            </Button>
                          )}
                          {c.status === 'scheduled' && (
                            <Button size="sm" variant="ghost" onClick={() => handleScheduleCampaign(c._id)}>
                              <Clock className="h-4 w-4" /> Schedule
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-line pt-4">
                <p className="text-[11px] text-muted">
                  Showing {campaigns.length} of {campPagination.total} campaigns (page {campPage} of {campPagination.pages})
                </p>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" disabled={campPage <= 1 || campLoading} onClick={() => { setCampPage(campPage - 1); void loadCampaigns(); }}>
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Prev
                  </Button>
                  <Button size="sm" variant="ghost" disabled={campPage >= campPagination.pages || campLoading} onClick={() => { setCampPage(campPage + 1); void loadCampaigns(); }}>
                    Next <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Campaign detail modal */}
      {detailOpen && campaignDetail && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center">
          <div className="bg-paper border border-line rounded-btn p-8 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="ui-label">Campaign stats</p>
                <h3 className="text-[20px] font-semibold">{campaignDetail.name}</h3>
              </div>
              <button type="button" onClick={() => setDetailOpen(false)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Status</span>
                <StatusPill status={campaignDetail.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Total recipients</span>
                <span className="font-mono">{campaignDetail.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Sent</span>
                <span className="font-mono">{campaignDetail.sent}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Failed</span>
                <span className="font-mono text-red-700">{campaignDetail.failed}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Opened</span>
                <span className="font-mono">{campaignDetail.opened}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Clicked</span>
                <span className="font-mono">{campaignDetail.clicked}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Unsubscribed</span>
                <span className="font-mono">{campaignDetail.unsubscribed}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Open rate</span>
                <span className="font-mono">{campaignDetail.openRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Click rate</span>
                <span className="font-mono">{campaignDetail.clickRate}%</span>
              </div>
              {campaignDetail.scheduledAt && (
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-muted">Scheduled</span>
                  <span className="font-mono text-[12px]">{formatDate(campaignDetail.scheduledAt)}</span>
                </div>
              )}
              {campaignDetail.sentAt && (
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-muted">Sent at</span>
                  <span className="font-mono text-[12px]">{formatDate(campaignDetail.sentAt)}</span>
                </div>
              )}
              {campaignDetail.lastError && (
                <div className="pt-2 border-t border-line">
                  <span className="text-[11px] text-red-700">{campaignDetail.lastError}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
