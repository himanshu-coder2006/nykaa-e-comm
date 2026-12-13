'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Download } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, PageHeader, Panel, StatCard, inr, formatDate } from '@/components/admin/ui';

export default function AdminReportsPage() {
  const [sales,setSales]=useState<any>(null);
  const [products,setProducts]=useState<any[]>([]);
  const [customers,setCustomers]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  const load = useCallback(async()=>{
    setLoading(true);
    try{
      const [s,p,c]:any[] = await Promise.all([adminApi.reports.sales(), adminApi.reports.products(), adminApi.reports.customers()]);
      setSales(s.data);
      setProducts(p.data||[]);
      setCustomers(c.data||[]);
      setError('');
    }catch(e:any){
      setError(e?.message||'Failed to load reports');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);

  const download = (url:string)=> window.open(url,'_blank');

  return (
    <>
      <PageHeader eyebrow="Analytics" title="Reports" description="Sales, product and customer reports. Export CSV for accounting." action={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-2"/>Refresh</Button>
          <Button variant="ghost" size="sm" onClick={()=>download(adminApi.exportOrders())}><Download className="h-4 w-4 mr-2"/>Orders CSV</Button>
          <Button variant="ghost" size="sm" onClick={()=>download(adminApi.exportProducts())}><Download className="h-4 w-4 mr-2"/>Products CSV</Button>
          <Button variant="ghost" size="sm" onClick={()=>download(adminApi.exportUsers())}><Download className="h-4 w-4 mr-2"/>Customers CSV</Button>
        </div>
      } />

      {error && <p className="mb-6 border-l-2 border-ink bg-paper px-4 py-3 text-[12px]">{error}</p>}

      {loading ? <div className="h-40 animate-pulse bg-mist/40"/> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total orders" value={sales?.summary?.orders||0} />
            <StatCard label="Revenue (paid)" value={inr(sales?.summary?.revenue||0)} />
            <StatCard label="Avg order" value={inr(Math.round(sales?.summary?.avgOrder||0))} />
            <StatCard label="Items sold" value={sales?.summary?.itemsSold||0} />
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-2">
            <Panel title="Sales by day (recent)">
              {(sales?.byDay||[]).length===0 ? <EmptyRow message="No sales data"/> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-line bg-mist/60">
                        {['Date','Orders','Revenue'].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {sales.byDay.map((d:any)=>(<tr key={d._id} className="border-b border-line last:border-0">
                        <td className="px-4 py-3 text-[12px]">{d._id}</td>
                        <td className="px-4 py-3 text-[12px]">{d.orders}</td>
                        <td className="px-4 py-3 text-[12px]">{inr(d.revenue||0)}</td>
                      </tr>))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
            <Panel title="Orders by status">
              {(sales?.byStatus||[]).length===0 ? <EmptyRow message="No data"/> : (
                <div className="divide-y divide-line">
                  {sales.byStatus.map((s:any)=>(<div key={s._id} className="flex justify-between px-5 py-3 text-[12px]">
                    <span className="uppercase tracking-[0.1em]">{s._id||'unknown'}</span>
                    <span className="font-medium">{s.count}</span>
                  </div>))}
                </div>
              )}
            </Panel>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-2">
            <Panel title="Top products (by revenue)">
              {products.length===0 ? <EmptyRow message="No product sales yet"/> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-line bg-mist/60">
                        {['Product','Units','Revenue'].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {products.slice(0,10).map((p:any,i:number)=>(<tr key={String(p._id)+i} className="border-b border-line last:border-0">
                        <td className="px-4 py-3 text-[12px]">{p.name||'-'}<span className="block text-muted">{p.brand||''}</span></td>
                        <td className="px-4 py-3 text-[12px]">{p.units}</td>
                        <td className="px-4 py-3 text-[12px]">{inr(p.revenue||0)}</td>
                      </tr>))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
            <Panel title="Top customers (by spend)">
              {customers.length===0 ? <EmptyRow message="No customer data yet"/> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-line bg-mist/60">
                        {['Customer','Orders','Spent','Last order'].map(h=><th key={h} className="ui-label px-4 py-3 font-medium">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {customers.slice(0,10).map((c:any,i:number)=>(<tr key={String(c._id)+i} className="border-b border-line last:border-0">
                        <td className="px-4 py-3 text-[12px]">{c.name||'-'}<span className="block text-muted">{c.email||''}</span></td>
                        <td className="px-4 py-3 text-[12px]">{c.orders}</td>
                        <td className="px-4 py-3 text-[12px]">{inr(c.spent||0)}</td>
                        <td className="px-4 py-3 text-[12px] text-muted">{formatDate(c.lastOrder)}</td>
                      </tr>))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
