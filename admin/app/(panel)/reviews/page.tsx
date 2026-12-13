'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, StatusPill, formatDate } from '@/components/admin/ui';

export default function AdminReviewsPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.reviews({limit:100});
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load reviews');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const setStatus=async(r:any,status:string)=>{
    try{
      await adminApi.updateReviewStatus(r._id,{status, isApproved: status==='approved'});
      toast(`Review ${status}`);
      await load();
    }catch(e:any){ toast(e?.message||'Update failed'); }
  };

  const remove=async(r:any)=>{
    if(!confirm('Delete this review?')) return;
    try{
      await adminApi.deleteReview(r._id);
      toast('Review deleted');
      await load();
    }catch(e:any){ toast(e?.message||'Delete failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Content" title="Reviews" description="Approve or reject product reviews." action={
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
      } />
      <Panel title="All reviews">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No reviews found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Product','Customer','Rating','Review','Status','Date','Actions'].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map((r:any)=>(<tr key={r._id} className="border-b border-line last:border-0 align-top">
                  <td className="px-4 py-3 text-[12px] font-medium">{r.product?.name||'-'}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{r.user?.name||'-'}<span className="block">{r.user?.email||''}</span></td>
                  <td className="px-4 py-3 text-[12px]">{r.rating}/5</td>
                  <td className="px-4 py-3 text-[12px] max-w-[320px]"><p className="font-medium">{r.title||''}</p><p className="text-muted mt-1">{r.comment||''}</p></td>
                  <td className="px-4 py-3"><StatusPill status={r.status || (r.isApproved?'approved':'pending')} /></td>
                  <td className="px-4 py-3 text-[12px] text-muted">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <Button size="sm" variant="ghost" onClick={()=>setStatus(r,'approved')}>Approve</Button>
                      <Button size="sm" variant="ghost" onClick={()=>setStatus(r,'rejected')}>Reject</Button>
                      <button onClick={()=>remove(r)} className="h-9 w-9 grid place-items-center border border-line hover:border-ink"><Trash2 className="h-3.5 w-3.5"/></button>
                    </div>
                  </td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
