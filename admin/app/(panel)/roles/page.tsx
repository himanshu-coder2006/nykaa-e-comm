'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Plus } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, formatDate } from '@/components/admin/ui';

const ROLES = ['superadmin','admin','manager','support','content'];
export default function AdminRolesPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<any|null|'new'>(null);
  const [draft,setDraft]=useState<any>({name:'',email:'',password:'',role:'manager',phone:''});
  const [saving,setSaving]=useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.admins();
      setItems(r.data?.items || r.data || []);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load admins (you may need superadmin/admin permission)');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    setSaving(true);
    try{
      if(editing==='new') await adminApi.createAdmin(draft);
      else await adminApi.updateAdmin(editing._id, { name:draft.name, email:draft.email, role:draft.role, phone:draft.phone, isActive:draft.isActive });
      toast('Admin saved');
      setEditing(null);
      await load();
    }catch(err:any){
      toast(err?.message||'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader eyebrow="System" title="Roles & Admin Users" description="Manage admin accounts and role-based access." action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button size="sm" onClick={()=>{setDraft({name:'',email:'',password:'',role:'manager',phone:'',isActive:true}); setEditing('new');}}><Plus className="h-4 w-4 mr-2"/>Add admin</Button>
        </div>
      } />
      <Panel title="Admin users">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No admin users found (or no permission)" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Name','Email','Role','Active','Last login',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map((a:any)=>(<tr key={a._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{a.name}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{a.email}</td>
                  <td className="px-4 py-3 text-[12px] uppercase tracking-[0.08em]">{a.role}</td>
                  <td className="px-4 py-3 text-[12px]">{a.isActive===false?'No':'Yes'}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{a.lastLogin?formatDate(a.lastLogin):'-'}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={()=>{setDraft({name:a.name,email:a.email,role:a.role,phone:a.phone||'',isActive:a.isActive!==false}); setEditing(a);}}>Edit</Button>
                  </td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-5 py-4 border-t border-line text-[12px] text-muted">
          <p className="font-medium text-ink mb-2">Role access (enforced by backend RBAC)</p>
          <ul className="space-y-1">
            <li><span className="font-medium text-ink">Super Admin:</span> full access including settings, admin users, audit.</li>
            <li><span className="font-medium text-ink">Manager:</span> catalogue/orders/customers/coupons/inventory/reports operations.</li>
            <li><span className="font-medium text-ink">Support:</span> orders/customers/reviews/returns view & limited edits.</li>
            <li><span className="font-medium text-ink">Content:</span> products/categories/brands/banners/reviews content management.</li>
          </ul>
        </div>
      </Panel>

      {editing && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-start justify-center overflow-y-auto px-4 py-10">
          <form onSubmit={save} className="w-full max-w-[620px] bg-paper border border-line p-6 md:p-8">
            <div className="flex justify-between border-b border-line pb-4">
              <div>
                <p className="ui-label">{editing==='new'?'New':'Edit'} admin</p>
                <h2 className="text-[28px] font-semibold mt-2">{editing==='new'?'Add admin user':'Edit admin user'}</h2>
              </div>
              <button type="button" onClick={()=>setEditing(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="grid gap-4 mt-6">
              <label className="block">
                <span className="ui-label">Name</span>
                <Input className="mt-2" value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} required/>
              </label>
              <label className="block">
                <span className="ui-label">Email</span>
                <Input className="mt-2" type="email" value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})} required/>
              </label>
              {editing==='new' && (
                <label className="block">
                  <span className="ui-label">Password</span>
                  <Input className="mt-2" type="password" value={draft.password} onChange={e=>setDraft({...draft,password:e.target.value})} required minLength={6}/>
                </label>
              )}
              <label className="block">
                <span className="ui-label">Role</span>
                <select className="mt-2 h-11 w-full border border-line px-3 text-[13px]" value={draft.role} onChange={e=>setDraft({...draft,role:e.target.value})}>
                  {ROLES.map(r=><option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="ui-label">Phone</span>
                <Input className="mt-2" value={draft.phone||''} onChange={e=>setDraft({...draft,phone:e.target.value})}/>
              </label>
              {editing!=='new' && (
                <label className="flex items-center gap-2 text-[12px]">
                  <input type="checkbox" checked={!!draft.isActive} onChange={e=>setDraft({...draft,isActive:e.target.checked})} className="accent-ink h-4 w-4"/>Active
                </label>
              )}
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
