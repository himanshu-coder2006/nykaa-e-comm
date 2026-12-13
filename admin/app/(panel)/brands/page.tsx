'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel } from '@/components/admin/ui';

type Brand = { _id:string; name:string; slug:string; tagline?:string; description?:string; logo?:string; isActive?:boolean; isFeatured?:boolean };
const empty = { name:'', slug:'', tagline:'', description:'', logo:'', isActive:true, isFeatured:false };

export default function AdminBrandsPage() {
  const [items,setItems]=useState<Brand[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<Brand|null|'new'>(null);
  const [draft,setDraft]=useState<any>(empty);
  const [saving,setSaving]=useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.brands({limit:200});
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load brands');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    setSaving(true);
    try{
      if(editing==='new') await adminApi.createBrand(draft);
      else await adminApi.updateBrand((editing as Brand)._id,draft);
      toast('Brand saved');
      setEditing(null);
      await load();
    }catch(err:any){
      toast(err?.message||'Save failed');
    } finally { setSaving(false); }
  };

  const remove=async(b:Brand)=>{
    if(!confirm(`Delete brand "${b.name}"?`)) return;
    try{
      await adminApi.deleteBrand(b._id);
      toast('Brand deleted');
      await load();
    }catch(err:any){ toast(err?.message||'Delete failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Brands" description={`${items.length} brands.`} action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button size="sm" onClick={()=>{setDraft({...empty}); setEditing('new');}}><Plus className="h-4 w-4 mr-2"/>Add brand</Button>
        </div>
      } />
      <Panel title="All brands">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No brands found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Name','Slug','Tagline','Active','Featured',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map(b=>(<tr key={b._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{b.name}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{b.slug}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{b.tagline||'-'}</td>
                  <td className="px-4 py-3 text-[12px]">{b.isActive===false?'No':'Yes'}</td>
                  <td className="px-4 py-3 text-[12px]">{b.isFeatured?'Yes':'No'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={()=>{setDraft({name:b.name,slug:b.slug,tagline:b.tagline||'',description:b.description||'',logo:b.logo||'',isActive:b.isActive!==false,isFeatured:!!b.isFeatured}); setEditing(b);}} className="h-9 w-9 grid place-items-center border border-line hover:bg-ink hover:text-paper"><Pencil className="h-3.5 w-3.5"/></button>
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
          <form onSubmit={save} className="w-full max-w-[620px] bg-paper border border-line p-6 md:p-8">
            <div className="flex justify-between border-b border-line pb-4">
              <div>
                <p className="ui-label">{editing==='new'?'New':'Edit'} brand</p>
                <h2 className="text-[28px] font-semibold mt-2">{editing==='new'?'Add brand':'Edit brand'}</h2>
              </div>
              <button type="button" onClick={()=>setEditing(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4 mt-6 md:grid-cols-2">
              <label className="block">
                <span className="ui-label">Name</span>
                <Input className="mt-2" value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Slug</span>
                <Input className="mt-2" value={draft.slug} onChange={e=>setDraft({...draft,slug:e.target.value})} placeholder="auto from name if blank"/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Tagline</span>
                <Input className="mt-2" value={draft.tagline} onChange={e=>setDraft({...draft,tagline:e.target.value})}/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Logo URL</span>
                <Input className="mt-2" value={draft.logo} onChange={e=>setDraft({...draft,logo:e.target.value})}/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Description</span>
                <textarea className="mt-2 w-full border border-line px-4 py-3 text-[13px]" rows={3} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/>
              </label>
              <label className="flex items-center gap-2 text-[12px]">
                <input type="checkbox" checked={!!draft.isActive} onChange={e=>setDraft({...draft,isActive:e.target.checked})} className="accent-ink h-4 w-4"/>Active
              </label>
              <label className="flex items-center gap-2 text-[12px]">
                <input type="checkbox" checked={!!draft.isFeatured} onChange={e=>setDraft({...draft,isFeatured:e.target.checked})} className="accent-ink h-4 w-4"/>Featured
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
