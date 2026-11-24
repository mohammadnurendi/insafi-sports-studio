'use client';
import {useState} from 'react';
import {CheckCircle2} from 'lucide-react';
import {api} from '../lib/client';
import {today,dateLabel,money} from '../lib/domain';
import {useApp,useData,Modal,Button,TextField,ErrorBox,Loading} from './ui';

export default function CompleteOrderDialog({orderId,onClose,onCompleted}){
  const {notify,refresh}=useApp();
  const [revision,setRevision]=useState(0),[date,setDate]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const {data,error:loadError,loading}=useData('orders/'+orderId,revision),order=data?.order;
  const deliveredDate=date||order?.shippingInfo?.deliveredDate||today();
  const allowed=order?.stage==='dikirim'&&order.outstanding===0;
  async function submit(e){
    e.preventDefault();setBusy(true);setError('');
    try{
      const r=await api('orders/'+orderId+'/complete',{method:'POST',body:{version:order.version,deliveredDate}});
      refresh();notify('Pesanan selesai dan dipindahkan ke riwayat.');onCompleted?.(r.order);onClose();
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <Modal title="Selesaikan pesanan" onClose={()=>{if(!busy)onClose();}}><form className="modal-body stack" onSubmit={submit}>
    <ErrorBox error={loadError||error}/>
    {loading?<Loading/>:order&&<>
      <div className="callout"><strong>{order.customerName}</strong><span>{order.ref} · {order.invoiceRef}</span></div>
      {allowed?<><p>Pastikan barang sudah diterima klien. Pesanan akan keluar dari daftar aktif dan masuk ke <strong>Riwayat selesai</strong>. Invoice dan riwayat pembayaran tetap tersimpan.</p>
        {order.shippingInfo?.sentDate&&<p className="muted">Dikirim {dateLabel(order.shippingInfo.sentDate)}{order.shippingInfo.courier?' melalui '+order.shippingInfo.courier:''}.</p>}
        <TextField label="Tanggal diterima" type="date" required min={order.shippingInfo?.sentDate||order.orderDate} max={today()} value={deliveredDate} onChange={e=>setDate(e.target.value)}/>
      </>:<ErrorBox error={order.stage==='selesai'?'Pesanan ini sudah selesai.':order.stage!=='dikirim'?'Pesanan harus berstatus Dikirim terlebih dahulu.':'Lunasi sisa tagihan '+money(order.outstanding)+' sebelum menyelesaikan pesanan.'}/>}
    </>}
    {error&&<Button type="button" disabled={busy} onClick={()=>{setError('');setRevision(v=>v+1);}}>Muat ulang data pesanan</Button>}
    <div className="modal-foot"><Button type="button" disabled={busy} onClick={onClose}>Kembali</Button><Button type="submit" kind="primary" icon={CheckCircle2} busy={busy} disabled={loading||!allowed}>Selesaikan pesanan</Button></div>
  </form></Modal>;
}
