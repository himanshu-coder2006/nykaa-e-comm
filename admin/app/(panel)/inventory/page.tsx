'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from '@/store/useToast';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel } from '@/components/admin/ui';

export default function AdminInventoryPage() {
  const [items,setItems]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState<string|null>(null);

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const r:any = await adminApi.inventory({limit:200});
      setItems(r.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load inventory');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{
    void load();
    const t=setInterval(load,15000);
    return ()=>clearInterval(t);
  },[load]);

  const save=async(item:any)=>{
    const pid = item.product?._id || item.product;
    if(!pid) return;
    setSaving(pid);
    try{
      await adminApi.updateInventory(pid,{quantity:Number(item.quantity)||0, lowStockThreshold:Number(item.lowStockThreshold)||0});
      toast('Stock updated');
    }catch(e:any){
      toast(e?.message||'Update failed');
    } finally { setSaving(null); }
  };

  const setField=(id:string,field:string,val:any)=>{
    setItems(list=>list.map(i=>i._id===id?{...i,[field]:val}:i));
  };

  return (
    <>
      <PageHeader eyebrow="Operations" title="Inventory" description="Stock levels. Low stock items are highlighted. Auto-refreshes every 15s." action={
        <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
      } />
      <Panel title="Stock">
        {error && <p className="px-5 py-3 text-[12px] border-b border-line">{error}</p>}
        {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : items.length===0 ? <EmptyRow message="No inventory records found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Product','SKU','Qty','Low stock at','Status',''].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {items.map((it:any)=>{
                  const low = Number(it.quantity)<=Number(it.lowStockThreshold||0);
                  return (
                    <tr key={it._id} className={`border-b border-line last:border-0 ${low?'bg-[#fff8f8] dark:bg-red-950/30':''}`}>
                      <td className="px-4 py-3 text-[12px] font-medium">{it.product?.name||'Unknown product'}<span className="block text-muted font-normal">{it.product?.brand||''}</span></td>
                      <td className="px-4 py-3 text-[12px] text-muted">{it.sku||it.product?.slug||'-'}</td>
                      <td className="px-4 py-3"><Input type="number" min={0} value={it.quantity} onChange={e=>setField(it._id,'quantity',e.target.value)} className="h-9 w-24" /></td>
                      <td className="px-4 py-3"><Input type="number" min={0} value={it.lowStockThreshold??0} onChange={e=>setField(it._id,'lowStockThreshold',e.target.value)} className="h-9 w-24" /></td>
                      <td className="px-4 py-3 text-[11px] uppercase tracking-[0.1em]">{low ? <span className="text-red-700 font-medium">Low stock</span> : <span className="text-muted">OK</span>}</td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost" disabled={saving===(it.product?._id||it.product)} onClick={()=>save(it)}>{saving===(it.product?._id||it.product)?'Saving…':'Save'}</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
