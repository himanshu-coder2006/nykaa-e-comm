'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, Eye } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, StatusPill, formatDate, inr } from '@/components/admin/ui';

export default function AdminCustomersPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');
  const [q,setQ]=useState('');
  const [page,setPage]=useState(1);
  const [pagination,setPagination]=useState({page:1,pages:1,total:0});
  const [selected,setSelected]=useState<any|null>(null);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.customers({page,limit:20,search:q});
      setItems(r.data||[]);
      setPagination(r.pagination||{page:1,pages:1,total:0});
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load customers');
    } finally { setLoading(false); }
  },[page,q]);

  useEffect(()=>{ void load(); },[load]);

  const toggleBlock=async(u:any)=>{
    try{
      await adminApi.toggleBlock(u._id);
      toast(u.isBlocked?'Customer unblocked':'Customer blocked');
      await load();
    }catch(e:any){ toast(e?.message||'Action failed'); }
  };

  const open=async(u:any)=>{
    try{
      const r:any=await adminApi.customer(u._id);
      setSelected(r.data);
    }catch(e:any){ toast(e?.message||'Failed to load customer'); }
  };

  return (
    <>
      <PageHeader eyebrow="People" title="Customers" description={`${pagination.total} customers.`} action={
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
      } />
      <Panel title="All customers" action={
        <form className="flex gap-2" onSubmit={e=>{e.preventDefault(); setPage(1); setQ(search.trim());}}>
          <Input placeholder="Search name/email" value={search} onChange={e=>setSearch(e.target.value)} className="h-10 w-[220px]"/>
          <Button type="submit" size="sm" className="h-10">Search</Button>
        </form>
      }>
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No customers found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Name','Email','Phone','Status','Joined',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map(u=>(<tr key={u._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{u.email}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{u.phone||'-'}</td>
                  <td className="px-4 py-3"><StatusPill status={u.isBlocked?'inactive':'active'} /></td>
                  <td className="px-4 py-3 text-[12px] text-muted">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <button onClick={()=>open(u)} className="text-muted hover:text-ink"><Eye className="h-4 w-4"/></button>
                      <button onClick={()=>toggleBlock(u)} className="text-[10px] uppercase tracking-[0.12em] underline text-muted hover:text-ink">{u.isBlocked?'Unblock':'Block'}</button>
                    </div>
                  </td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
        {pagination.pages>1 && <div className="flex justify-between px-5 py-4 border-t border-line">
          <span className="ui-label">Page {pagination.page} of {pagination.pages}</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button>
            <Button variant="ghost" size="sm" disabled={page>=pagination.pages} onClick={()=>setPage(p=>p+1)}>Next</Button>
          </div>
        </div>}
      </Panel>

      {selected && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-start justify-center overflow-y-auto px-4 py-10">
          <div className="w-full max-w-[820px] bg-paper border border-line p-6 md:p-8">
            <div className="flex justify-between border-b border-line pb-4">
              <div>
                <p className="ui-label">Customer</p>
                <h2 className="text-[28px] font-semibold mt-2">{selected.user?.name}</h2>
                <p className="text-[12px] text-muted mt-1">{selected.user?.email} · {selected.user?.phone||'-'}</p>
              </div>
              <button onClick={()=>setSelected(null)} className="h-10 w-10 border border-line">×</button>
            </div>
            <div className="mt-6">
              <p className="ui-label mb-3">Order history ({(selected.orders||[]).length})</p>
              <div className="border border-line divide-y divide-line max-h-[420px] overflow-y-auto">
                {(selected.orders||[]).length===0 ? <div className="p-4 text-[12px] text-muted">No orders yet.</div> : (selected.orders||[]).map((o:any)=>(<div key={o._id} className="flex items-center justify-between gap-4 px-4 py-3 text-[12px]">
                  <div>
                    <p className="font-medium">{o.orderNumber}</p>
                    <p className="text-muted mt-1">{formatDate(o.createdAt)} · {o.items?.length||0} items</p>
                  </div>
                  <div className="text-right">
                    <p>{inr(o.totals?.total||0)}</p>
                    <p className="text-muted uppercase text-[10px] tracking-[0.1em] mt-1">{o.status}</p>
                  </div>
                </div>))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
