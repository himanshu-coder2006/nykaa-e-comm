'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel } from '@/components/admin/ui';

type Cat = { _id:string; key:string; title:string; route?:string; navLabel?:string; description?:string; isActive?:boolean; sortOrder?:number };
const empty = { key:'', title:'', route:'', navLabel:'', description:'', sortOrder:0, isActive:true };

export default function AdminCategoriesPage() {
  const [items,setItems]=useState<Cat[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<Cat|null|'new'>(null);
  const [draft,setDraft]=useState<any>(empty);
  const [saving,setSaving]=useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.categories({limit:200});
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load categories');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const openNew=()=>{ setDraft({...empty}); setEditing('new'); };
  const openEdit=(c:Cat)=>{ setDraft({key:c.key,title:c.title,route:c.route||'',navLabel:c.navLabel||'',description:c.description||'',sortOrder:c.sortOrder||0,isActive:c.isActive!==false}); setEditing(c); };

  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    setSaving(true);
    try{
      const payload={...draft, sortOrder:Number(draft.sortOrder)||0};
      if(editing==='new') await adminApi.createCategory(payload);
      else await adminApi.updateCategory((editing as Cat)._id,payload);
      toast('Category saved');
      setEditing(null);
      await load();
    }catch(err:any){
      toast(err?.message||'Save failed');
    } finally { setSaving(false); }
  };

  const remove=async(c:Cat)=>{
    if(!confirm(`Delete category "${c.title}"?`)) return;
    try{
      await adminApi.deleteCategory(c._id);
      toast('Category deleted');
      await load();
    }catch(err:any){ toast(err?.message||'Delete failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Categories" description={`${items.length} categories.`} action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-2"/>Add category</Button>
        </div>
      } />
      <Panel title="All categories">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No categories found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Title','Key','Route','Order','Active',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map(c=>(<tr key={c._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{c.title}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{c.key}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{c.route||'-'}</td>
                  <td className="px-4 py-3 text-[12px]">{c.sortOrder??0}</td>
                  <td className="px-4 py-3 text-[12px]">{c.isActive===false?'No':'Yes'}</td>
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
          <form onSubmit={save} className="w-full max-w-[620px] bg-paper border border-line p-6 md:p-8">
            <div className="flex justify-between border-b border-line pb-4">
              <div>
                <p className="ui-label">{editing==='new'?'New':'Edit'} category</p>
                <h2 className="text-[28px] font-semibold mt-2">{editing==='new'?'Add category':'Edit category'}</h2>
              </div>
              <button type="button" onClick={()=>setEditing(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4 mt-6 md:grid-cols-2">
              <label className="block">
                <span className="ui-label">Title</span>
                <Input className="mt-2" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Key (slug)</span>
                <Input className="mt-2" value={draft.key} onChange={e=>setDraft({...draft,key:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Route</span>
                <Input className="mt-2" value={draft.route} onChange={e=>setDraft({...draft,route:e.target.value})} placeholder="/women"/>
              </label>
              <label className="block">
                <span className="ui-label">Nav label</span>
                <Input className="mt-2" value={draft.navLabel} onChange={e=>setDraft({...draft,navLabel:e.target.value})}/>
              </label>
              <label className="block md:col-span-2">
                <span className="ui-label">Description</span>
                <textarea className="mt-2 w-full border border-line px-4 py-3 text-[13px]" rows={3} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/>
              </label>
              <label className="block">
                <span className="ui-label">Sort order</span>
                <Input className="mt-2" type="number" value={draft.sortOrder} onChange={e=>setDraft({...draft,sortOrder:e.target.value})}/>
              </label>
              <label className="flex items-center gap-2 text-[12px] mt-8">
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
