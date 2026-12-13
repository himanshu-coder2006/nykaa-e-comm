'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, formatDate, inr } from '@/components/admin/ui';

const empty = { code:'', type:'percent', value:10, minOrderAmount:0, maxDiscount:0, usageLimit:0, perUserLimit:1, expiresAt:'', isActive:true, description:'', campaignName:'' };
export default function AdminCouponsPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<any|null|'new'>(null);
  const [draft,setDraft]=useState<any>(empty);
  const [saving,setSaving]=useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.coupons({limit:200});
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load coupons');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const openEdit=(c:any)=>{
    setDraft({ code:c.code, type:c.type||'percent', value:c.value??0, minOrderAmount:c.minOrderAmount??0, maxDiscount:c.maxDiscount??0, usageLimit:c.usageLimit??0, perUserLimit:c.perUserLimit??1, expiresAt:c.expiresAt?String(c.expiresAt).slice(0,10):'', isActive:c.isActive!==false, description:c.description||'', campaignName:c.campaignName||'' });
    setEditing(c);
  };

  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    setSaving(true);
    try{
      const payload={...draft, code:String(draft.code).toUpperCase().trim(), value:Number(draft.value), minOrderAmount:Number(draft.minOrderAmount), maxDiscount:Number(draft.maxDiscount), usageLimit:Number(draft.usageLimit), perUserLimit:Number(draft.perUserLimit), expiresAt: draft.expiresAt||undefined };
      if(editing==='new') await adminApi.createCoupon(payload);
      else await adminApi.updateCoupon(editing._id,payload);
      toast('Coupon saved');
      setEditing(null);
      await load();
    }catch(err:any){
      toast(err?.message||'Save failed');
    } finally { setSaving(false); }
  };

  const remove=async(c:any)=>{
    if(!confirm(`Delete coupon ${c.code}?`)) return;
    try{
      await adminApi.deleteCoupon(c._id);
      toast('Coupon deleted');
      await load();
    }catch(err:any){ toast(err?.message||'Delete failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Marketing" title="Coupons" description={`${items.length} coupons.`} action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button size="sm" onClick={()=>{setDraft({...empty}); setEditing('new');}}><Plus className="h-4 w-4 mr-2"/>Add coupon</Button>
        </div>
      } />
      <Panel title="All coupons">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No coupons found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Code','Type','Value','Min order','Expiry','Used','Active',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map(c=>(<tr key={c._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-semibold">{c.code}</td>
                  <td className="px-4 py-3 text-[12px]">{c.type}</td>
                  <td className="px-4 py-3 text-[12px]">{c.type==='percent'?`${c.value}%`:inr(c.value||0)}</td>
                  <td className="px-4 py-3 text-[12px]">{inr(c.minOrderAmount||0)}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{c.expiresAt?formatDate(c.expiresAt):'-'}</td>
                  <td className="px-4 py-3 text-[12px]">{c.usedCount||0}{c.usageLimit?`/${c.usageLimit}`:''}</td>
                  <td className="px-4 py-3 text-[12px]">{c.isActive!==false?'Yes':'No'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={()=>openEdit(c)} className="h-9 w-9 grid place-items-center border border-line hover:bg-ink hover:text-paper"><Pencil className="h-3.5 w-3.5"/></button>
                      <button onClick={()=>remove(c)} className="h-9 w-9 grid place-items-center border border-line hover:border-ink"><Trash2 className="h-3.5 w-3.5"/></button>
                    </div>
                  </td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {editing && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-start justify-center overflow-y-auto px-4 py-10">
          <form onSubmit={save} className="w-full max-w-[700px] bg-paper border border-line p-6 md:p-8">
            <div className="flex justify-between border-b border-line pb-4">
              <div>
                <p className="ui-label">{editing==='new'?'New':'Edit'} coupon</p>
                <h2 className="text-[28px] font-semibold mt-2">{editing==='new'?'Add coupon':'Edit coupon'}</h2>
              </div>
              <button type="button" onClick={()=>setEditing(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4 mt-6 md:grid-cols-2">
              <label className="block">
                <span className="ui-label">Code</span>
                <Input className="mt-2 uppercase" value={draft.code} onChange={e=>setDraft({...draft,code:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Type</span>
                <select className="mt-2 h-11 w-full border border-line px-3 text-[13px]" value={draft.type} onChange={e=>setDraft({...draft,type:e.target.value})}>
                  <option value="percent">Percentage</option>
                  <option value="fixed">Flat amount</option>
                </select>
              </label>
              <label className="block">
                <span className="ui-label">Value ({draft.type==='percent'?'%':'₹'})</span>
                <Input className="mt-2" type="number" min={0} value={draft.value} onChange={e=>setDraft({...draft,value:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Min order (₹)</span>
                <Input className="mt-2" type="number" min={0} value={draft.minOrderAmount} onChange={e=>setDraft({...draft,minOrderAmount:e.target.value})}/>
              </label>
              <label className="block">
                <span className="ui-label">Max discount (₹, 0=none)</span>
                <Input className="mt-2" type="number" min={0} value={draft.maxDiscount} onChange={e=>setDraft({...draft,maxDiscount:e.target.value})}/>
              </label>
              <label className="block">
                <span className="ui-label">Usage limit (0=unlimited)</span>
                <Input className="mt-2" type="number" min={0} value={draft.usageLimit} onChange={e=>setDraft({...draft,usageLimit:e.target.value})}/>
              </label>
              <label className="block">
                <span className="ui-label">Per user limit</span>
                <Input className="mt-2" type="number" min={0} value={draft.perUserLimit} onChange={e=>setDraft({...draft,perUserLimit:e.target.value})}/>
              </label>
              <label className="block">
                <span className="ui-label">Expiry date</span>
                <Input className="mt-2" type="date" value={draft.expiresAt} onChange={e=>setDraft({...draft,expiresAt:e.target.value})}/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Description</span>
                <Input className="mt-2" value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/>
              </label>
              <label className="flex items-center gap-2 text-[12px]">
                <input type="checkbox" checked={!!draft.isActive} onChange={e=>setDraft({...draft,isActive:e.target.checked})} className="accent-ink h-4 w-4"/>Active
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
              <Button type="button" variant="ghost" onClick={()=>setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving?'Saving…':'Save'}</Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
