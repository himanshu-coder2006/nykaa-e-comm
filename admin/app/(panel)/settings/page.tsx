'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, Panel } from '@/components/admin/ui';

export default function AdminSettingsPage() {
  const [data,setData]=useState<any>({});
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.settings();
      setData(r.data||{});
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load settings');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const set = (path:string, value:any) => {
    setData((prev:any)=>{
      const next = JSON.parse(JSON.stringify(prev||{}));
      const parts=path.split('.');
      let cur=next;
      for(let i=0;i<parts.length-1;i++){
        cur[parts[i]] = cur[parts[i]] || {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length-1]] = value;
      return next;
    });
  };

  const save = async (e:React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try{
      await adminApi.updateSettings(data);
      toast('Settings saved');
    }catch(e:any){
      toast(e?.message||'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader eyebrow="System" title="Settings" description="Store configuration. Saved values apply to the live site/admin." action={
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
      } />
      {error && <p className="mb-6 border-l-2 border-ink bg-paper px-4 py-3 text-[12px]">{error}</p>}
      {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : (
        <form onSubmit={save} className="space-y-8 max-w-[900px]">
          <Panel title="Store identity">
            <div className="p-5 grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="ui-label">Store name</span>
                <Input className="mt-2" value={data.siteName||''} onChange={e=>set('siteName', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Tagline</span>
                <Input className="mt-2" value={data.tagline||''} onChange={e=>set('tagline', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Support email</span>
                <Input className="mt-2" value={data.supportEmail||''} onChange={e=>set('supportEmail', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Support phone</span>
                <Input className="mt-2" value={data.supportPhone||''} onChange={e=>set('supportPhone', e.target.value)} />
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Logo URL</span>
                <Input className="mt-2" value={data.logo||''} onChange={e=>set('logo', e.target.value)} placeholder="https://..." />
              </label>
            </div>
          </Panel>
          <Panel title="Shipping & tax">
            <div className="p-5 grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="ui-label">Default shipping charge (₹)</span>
                <Input className="mt-2" type="number" min={0} value={data.shipping?.defaultCharge ?? ''} onChange={e=>set('shipping.defaultCharge', Number(e.target.value))} />
              </label>
              <label className="block">
                <span className="ui-label">Free shipping above (₹)</span>
                <Input className="mt-2" type="number" min={0} value={data.shipping?.freeAbove ?? ''} onChange={e=>set('shipping.freeAbove', Number(e.target.value))} />
              </label>
              <label className="block">
                <span className="ui-label">GSTIN</span>
                <Input className="mt-2" value={data.gst?.gstin||''} onChange={e=>set('gst.gstin', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Legal name</span>
                <Input className="mt-2" value={data.gst?.legalName||''} onChange={e=>set('gst.legalName', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Default HSN</span>
                <Input className="mt-2" value={data.gst?.hsnDefault||''} onChange={e=>set('gst.hsnDefault', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Currency symbol</span>
                <Input className="mt-2" value={data.gst?.currencySymbol||'₹'} onChange={e=>set('gst.currencySymbol', e.target.value)} />
              </label>
            </div>
          </Panel>
          <Panel title="Address">
            <div className="p-5 grid gap-4 md:grid-cols-2">
              <label className="block md:col-span-2">
                <span className="ui-label">Line 1</span>
                <Input className="mt-2" value={data.address?.line1||''} onChange={e=>set('address.line1', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">City</span>
                <Input className="mt-2" value={data.address?.city||''} onChange={e=>set('address.city', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">State</span>
                <Input className="mt-2" value={data.address?.state||''} onChange={e=>set('address.state', e.target.value)} />
              </label>
              <label className="block">
                <span className="ui-label">Pincode</span>
                <Input className="mt-2" value={data.address?.pincode||''} onChange={e=>set('address.pincode', e.target.value)} />
              </label>
            </div>
          </Panel>
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>{saving?'Saving…':'Save settings'}</Button>
          </div>
        </form>
      )}
    </>
  );
}
