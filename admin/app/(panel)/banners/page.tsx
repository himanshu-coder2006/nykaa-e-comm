'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel } from '@/components/admin/ui';

const empty = { title:'', subtitle:'', image:'', link:'', placement:'home-promo', isActive:true, sortOrder:0 };
export default function AdminBannersPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<any|null|'new'>(null);
  const [draft,setDraft]=useState<any>(empty);
  const [saving,setSaving]=useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.banners();
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load banners');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    setSaving(true);
    try{
      const payload={...draft, sortOrder:Number(draft.sortOrder)||0};
      if(editing==='new') await adminApi.createBanner(payload);
      else await adminApi.updateBanner(editing._id,payload);
      toast('Banner saved');
      setEditing(null);
      await load();
    }catch(err:any){
      toast(err?.message||'Save failed');
    } finally { setSaving(false); }
  };

  const remove=async(b:any)=>{
    if(!confirm(`Delete banner "${b.title}"?`)) return;
    try{
      await adminApi.deleteBanner(b._id);
      toast('Banner deleted');
      await load();
    }catch(err:any){ toast(err?.message||'Delete failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Content" title="Banners / CMS" description="Manage homepage and promotional banners." action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button size="sm" onClick={()=>{setDraft({...empty}); setEditing('new');}}><Plus className="h-4 w-4 mr-2"/>Add banner</Button>
        </div>
      } />
      <Panel title="Banners">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No banners found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Title','Placement','Link','Order','Active',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map((b:any)=>(<tr key={b._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{b.title}<span className="block text-muted font-normal">{b.subtitle||''}</span></td>
                  <td className="px-4 py-3 text-[12px]">{b.placement}</td>
                  <td className="px-4 py-3 text-[12px] text-muted truncate max-w-[220px]">{b.link||'-'}</td>
                  <td className="px-4 py-3 text-[12px]">{b.sortOrder??0}</td>
                  <td className="px-4 py-3 text-[12px]">{b.isActive===false?'No':'Yes'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={()=>{setDraft({title:b.title,subtitle:b.subtitle||'',image:b.image||'',link:b.link||'',placement:b.placement||'home-promo',isActive:b.isActive!==false,sortOrder:b.sortOrder||0}); setEditing(b);}} className="h-9 w-9 grid place-items-center border border-line hover:bg-ink hover:text-paper"><Pencil className="h-3.5 w-3.5"/></button>
                      <button onClick={()=>remove(b)} className="h-9 w-9 grid place-items-center border border-line hover:border-ink"><Trash2 className="h-3.5 w-3.5"/></button>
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
                <p className="ui-label">{editing==='new'?'New':'Edit'} banner</p>
                <h2 className="text-[28px] font-semibold mt-2">{editing==='new'?'Add banner':'Edit banner'}</h2>
              </div>
              <button type="button" onClick={()=>setEditing(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4 mt-6 md:grid-cols-2">
              <label className="block md:col-span-2">
                <span className="ui-label">Title</span>
                <Input className="mt-2" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} required/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Subtitle</span>
                <Input className="mt-2" value={draft.subtitle} onChange={e=>setDraft({...draft,subtitle:e.target.value})}/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Image URL</span>
                <Input className="mt-2" value={draft.image} onChange={e=>setDraft({...draft,image:e.target.value})} placeholder="https://..."/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Link URL</span>
                <Input className="mt-2" value={draft.link} onChange={e=>setDraft({...draft,link:e.target.value})} placeholder="/women"/>
              </label>
              <label className="block">
                <span className="ui-label">Placement</span>
                <select className="mt-2 h-11 w-full border border-line px-3 text-[13px]" value={draft.placement} onChange={e=>setDraft({...draft,placement:e.target.value})}>
                  <option value="home-hero">home-hero</option>
                  <option value="home-promo">home-promo</option>
                  <option value="category">category</option>
                  <option value="sale">sale</option>
                </select>
              </label>
              <label className="block">
                <span className="ui-label">Sort order</span>
                <Input className="mt-2" type="number" value={draft.sortOrder} onChange={e=>setDraft({...draft,sortOrder:e.target.value})}/>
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
