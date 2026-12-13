'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, StatusPill, formatDate, inr } from '@/components/admin/ui';

export default function AdminReturnsPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.orders({limit:100});
      const all=(r.data||[]).filter((o:any)=> ['returned','refunded','cancelled'].includes(o.status) || (o.refund && o.refund.status && o.refund.status!=='none'));
      setItems(all);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load returns');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const mark = async (o:any, status:string) => {
    try {
      await adminApi.updateOrderStatus(o._id,{status});
      toast(`Order ${o.orderNumber} marked ${status}`);
      await load();
    } catch(e:any){ toast(e?.message||'Update failed'); }
  };

  const refund = async (o:any) => {
    const amount = o.totals?.total||0;
    if(!confirm(`Process refund of ${inr(amount)} for ${o.orderNumber}?`)) return;
    try {
      await adminApi.refundOrder(o._id,{ amount, reason: 'Admin approved refund' });
      toast('Refund processed');
      await load();
    } catch(e:any){ toast(e?.message||'Refund failed'); }
  };

  return (
    <>
      <PageHeader eyebrow="Operations" title="Returns / Refunds" description="Orders with return/refund/cancel status. Approve refunds from here." action={
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
      } />
      <Panel title="Return & refund requests">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No return/refund requests" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Order','Customer','Date','Total','Payment','Status','Refund','Actions'].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map((o:any)=>(<tr key={o._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-[12px] font-medium">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-[12px] text-muted">{o.user?.name||'-'}<span className="block">{o.user?.email||''}</span></td>
                  <td className="px-4 py-3 text-[12px] text-muted">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-[12px]">{inr(o.totals?.total||0)}</td>
                  <td className="px-4 py-3"><StatusPill status={o.payment?.status||'pending'}/></td>
                  <td className="px-4 py-3"><StatusPill status={o.status}/></td>
                  <td className="px-4 py-3 text-[12px]">{o.refund?.status && o.refund.status!=='none' ? <span>{o.refund.status} {o.refund.amount?`(${inr(o.refund.amount)})`:''}</span> : <span className="text-muted">-</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <Button size="sm" variant="ghost" onClick={()=>mark(o,'returned')}>Mark Returned</Button>
                      <Button size="sm" variant="ghost" onClick={()=>refund(o)}>Refund</Button>
                      <Button size="sm" variant="ghost" onClick={()=>mark(o,'cancelled')}>Reject/Cancel</Button>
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
