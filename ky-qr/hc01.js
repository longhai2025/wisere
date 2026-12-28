const HC01=(()=>{
const title='HC-01. Bìa hồ sơ bệnh án'
const docs=['Thông tin hành chính, mẫu cam kết, tài liệu của cơ sở khám bệnh, chữa bệnh chuyển đến','Các bệnh án (Nội khoa, ngoại khoa, sản khoa, nhi khoa,...)','Giấy, phiếu chỉ định xét nghiệm, cận lâm sàng, kết quả','Giấy, phiếu khám, đánh giá, theo dõi của bác sỹ','Giấy, phiếu đánh giá, theo dõi, chăm sóc của điều dưỡng','Giấy, phiếu gây mê, phẫu thuật, thủ thuật','Giấy, phiếu chuyển viện, ra viện, bản tóm tắt hồ sơ bệnh án','Các mẫu giấy, phiếu khác']
const groups=[
 ['Phần hành chính','Thông tin hành chính','Thông tin khám, chữa bệnh ban đầu'],
 ['Phần tổng kết bệnh án ra viện','Nội dung đầy đủ','Mã hóa ICD đầy đủ','Tình trạng ra viện'],
 ['Cận lâm sàng','Chỉ định','Kết quả'],
 ['Phiếu theo dõi, chăm sóc của điều dưỡng','Đầy đủ các phiếu','Xử trí, can thiệp của điều dưỡng'],
 ['Phẫu thuật, thủ thuật, gây mê hồi sức','Hội chẩn phẫu thuật có sự tham gia của bác sỹ gây mê, phẫu thuật viên','Đầy đủ các phiếu gây mê, hồi tỉnh','Giấy cam kết chấp thuận phẫu thuật, thủ thuật và gây mê hồi sức','Bảng kiểm an toàn phẫu thuật'],
 ['Thanh toán ra viện','Thanh toán ra viện']]
const grades=['Bệnh án chưa đạt lần 1: Trả lại khoa','Bệnh án chưa đạt lần 2: Trả lại khoa','Bệnh án đạt yêu cầu: Chuyển lưu trữ']
const methods=['Mê nội khí quản','Mê mask thanh quản','Mê tĩnh mạch','Tê tủy sống','Tê ngoài màng cứng','Tê đám rối thần kinh','Tiền mê + Tê tại chỗ','Khác']
const options={branch:['Nha khoa Wisere II','Nha khoa Wisere I'],gender:['Nam','Nữ','Khác'],type:['Ngoại trú','Nội trú','Điều trị ban ngày'],room:['Điều trị','Phòng khám 01','Phòng khám 02'],dept:['Không','Răng Hàm Mặt','Khoa ngoại'],giver:['','Trần Minh Đức','Lê Ánh Mai'],receiver:['','Vũ Minh Anh','Đỗ Ngọc Lan']}
const roman=['I','II','III','IV','V','VI','VII','VIII']
const date=d=>d?d.split('-').reverse().join('/'):'—'
function checked(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return null
 const a={}
 for(const [k,list] of Object.entries(options)){
  if(!list.includes(v[k]))return null
  a[k]=v[k]
 }
 for(const k of ['arrival','exit','first','second','received0','received1','received2']){
  const d=v[k]||''
  if(typeof d!=='string'||(d&&(!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)))return null
  a[k]=d
 }
 if(!a.arrival||a.exit&&a.exit<a.arrival)return null
 if(typeof v.bed!=='string'||!/^[\p{L}\p{M}0-9 ._-]{0,18}$/u.test(v.bed))return null
 a.bed=v.bed
 for(let i=0;i<16;i++){
  if(!/^\d{1,3}$/.test(String(v['q'+i])))return null
  a['q'+i]=String(Number(v['q'+i])).padStart(2,'0')
 }
 const flags=[...groups.flatMap((g,i)=>g.slice(1).map((_,j)=>'c'+i+j)),...grades.map((_,i)=>'grade'+i),...methods.map((_,i)=>'m'+i)]
 for(const k of flags)a[k]=v[k]==='on'?'on':''
 return a
}
function info(v){
 const methodsText=methods.filter((_,i)=>v['m'+i]).join(', ')||'Chưa chọn'
 return {title,clinic:v.branch,paragraphs:[
 ['Thông tin chung','Khoa Răng Hàm Mặt · '+v.type+' · '+v.room+'. Ngày vào viện '+date(v.arrival)+'.'],
 ['Thành phần hồ sơ','Số lượng ghi nhận ngày '+date(v.first)+' và '+date(v.second)+'. Xem chi tiết các mục I–V trong bản PDF bên dưới.'],
 ['Phương pháp gây mê hồi sức dự kiến',methodsText],
 ['Xác nhận thông tin','Tôi đã xem và xác nhận thông tin trên bìa hồ sơ này. Đây là bản thử nghiệm, không phải phiếu đồng ý điều trị.']
 ]}
}
async function pdf(s,lines,t){
 const {default:PDF}=await import('pdfkit')
 const path=require('path'),a=s.hc
 const when=x=>new Date(x).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
 return new Promise((resolve,reject)=>{
 const d=new PDF({size:'A4',margin:0,info:{Title:title}}),parts=[]
 d.on('data',b=>parts.push(b)).on('end',()=>resolve(Buffer.concat(parts))).on('error',reject)
 d.registerFont('b',path.join(process.cwd(),'ky-qr/lib/bold.ttf')).registerFont('r',path.join(process.cwd(),'ky-qr/lib/regular.ttf'))
 const text=(x,y,str,size=9,b=false,color='#202b3a')=>d.font(b?'b':'r').fontSize(size).fillColor(color).text(str,x,y,{lineBreak:false})
 const heading=(y,str)=>{d.rect(27,y,541,17).fill('#eaf5fa');text(32,y+3,str,9.2,true,'#175477')}
 const line=y=>d.moveTo(28,y).lineTo(566,y).lineWidth(.5).strokeColor('#d8e0e8').stroke()
 const check=(x,y,label,test,size=8.1)=>{d.rect(x,y+1,7,7).lineWidth(.7).stroke('#8194a8');if(test)d.moveTo(x+1,y+4).lineTo(x+3,y+7).lineTo(x+6,y+2).lineWidth(1.2).stroke('#086691');text(x+11,y,label,size)}
 text(28,23,a.branch,10,true);text(28,38,'Khoa RĂNG HÀM MẶT',8)
 text(220,24,'BÌA HỒ SƠ BỆNH ÁN',15,true);text(223,45,'HC-01   /   '+s.id,9)
 text(432,20,'Mã người bệnh   KH000128',8.5);text(432,33,'Mã YT / Số vào viện   DEMO128',8.5);text(432,46,'Số lưu trữ   CN000128',8.5)
 heading(65,'I    THÔNG TIN CHUNG')
 text(32,89,'Họ tên    NGUYỄN VĂN AN',9,true);text(245,89,'Ngày sinh    12/04/1992');text(430,89,'Giới tính    '+a.gender)
 text(32,105,'Ngày vào viện   '+date(a.arrival));text(245,105,'Ngày ra viện   '+date(a.exit));text(430,105,'Địa chỉ    —')
 text(32,121,'Phương pháp điều trị    '+a.type);text(245,121,'Phòng    '+a.room);text(430,121,'Giường    '+(a.bed||'—'),8)
 text(32,137,'Khoa chuyển đến    '+a.dept)
 heading(155,'II    CÁC TRANG CUỐI CỦA HỒ SƠ BỆNH ÁN')
 text(32,178,'Phần 1. Thành phần và thứ tự sắp xếp các mẫu giấy, phiếu trong hồ sơ bệnh án',9,true)
 text(32,195,'Nội dung',8.5,true);text(433,195,date(a.first),8,true);text(505,195,date(a.second),8,true)
 docs.forEach((item,i)=>{const y=211+i*15;line(y-3);text(32,y,roman[i]+'.',8);text(56,y,item,8.3);text(445,y,a['q'+i*2]);text(517,y,a['q'+(i*2+1)])})
 line(329);text(32,336,'Phần 2. Phần kiểm soát của đơn vị nhận và lưu trữ hồ sơ bệnh án',9,true)
 let y=354
 groups.forEach(([h,...items],i)=>{
  if(i===5){check(32,y,'6. '+h,a.c50,8.6);return}
  text(32,y,(i+1)+'. '+h,8.5,true);y+=12
  items.forEach((item,j)=>check(j%2?342:32,y+Math.floor(j/2)*12,item,a['c'+i+j],8))
  y+=Math.ceil(items.length/2)*12+4
 })
 heading(537,'III    PHÂN LOẠI BỆNH ÁN');text(346,540,'IV    NGÀY NHẬN HSBA',9.2,true,'#175477')
 grades.forEach((label,i)=>{check(32,560+i*14,label,a['grade'+i]);text(347,560+i*14,date(a['received'+i]),8.5)})
 text(32,605,'Người giao hồ sơ    '+(a.giver||'—'));text(347,605,'Người nhận hồ sơ    '+(a.receiver||'—'))
 heading(624,'V    PHƯƠNG PHÁP GÂY MÊ HỒI SỨC DỰ KIẾN')
 methods.forEach((m,i)=>check(32+i%4*135,648+Math.floor(i/4)*14,m,a['m'+i]))
 heading(681,'VI    XÁC NHẬN THÔNG TIN CỦA NGƯỜI BỆNH')
 text(32,708,'Tôi đã xem và xác nhận thông tin trên bìa hồ sơ này.',9)
 text(32,730,'Bản thử nghiệm • Không phải phiếu đồng ý điều trị',8.4,true,'#7a5960')
 text(32,748,'Tạo lúc '+when(s.start),8)
 text(416,707,'NGƯỜI BỆNH',9,true)
 if(lines){
 d.save().translate(377,720).scale(.15).lineWidth(6).lineCap('round').lineJoin('round')
 for(const l of lines){d.moveTo(...l[0]);for(const p of l.slice(1))d.lineTo(...p);d.stroke('#183f99')}
 d.restore();text(383,799,'Đã ký lúc '+when(t),8.2,false,'#127956')
 }else text(408,740,'(Ký, ghi rõ họ tên)',8)
 text(410,784,'Nguyễn Văn An',10,true)
 line(815);text(32,819,'WISERE     /     HC-01     •     Dữ liệu giả lập',8);text(542,819,'1 / 1',8)
 d.end()
 })
}
return {title,docs,groups,grades,methods,options,roman,date,checked,info,pdf}
})()
if(typeof module!=='undefined')module.exports=HC01
