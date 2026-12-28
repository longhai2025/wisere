const title='Phiếu cam kết nhổ răng'
const paragraphs=[
['Phương án điều trị','Nhổ răng 38 (răng khôn hàm dưới bên trái) theo kế hoạch điều trị đã trao đổi với bác sĩ Trần Minh Đức.'],
['Thông tin đã trao đổi','Tôi đã được giải thích về mục đích, phương pháp thực hiện, lựa chọn thay thế và các nguy cơ có thể xảy ra như đau, sưng, chảy máu hoặc nhiễm trùng.'],
['Xác nhận của người bệnh','Tôi đã có cơ hội đặt câu hỏi và được giải đáp. Tôi tự nguyện đồng ý thực hiện thủ thuật được mô tả trong phiếu này.']]
const name='Nguyễn Văn An', clinic='Nha khoa Wisere'
const date=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
async function pdf(s,lines,time){
 const {default:PDF}=await import('pdfkit')
 return new Promise((resolve,reject)=>{
 const d=new PDF({size:'A4',margin:0,info:{Title:title}}),buffers=[]
 d.on('data',b=>buffers.push(b)).on('end',()=>resolve(Buffer.concat(buffers))).on('error',reject)
 d.registerFont('b',require('path').join(process.cwd(),'ky-qr/lib/bold.ttf')).registerFont('r',require('path').join(process.cwd(),'ky-qr/lib/regular.ttf'))
 const txt=(str,x,y,size=11,b=false,color='#233246',width=495,align='left')=>d.font(b?'b':'r').fontSize(size).fillColor(color).text(str,x,y,{width,align,lineGap:4})
 const line=y=>d.moveTo(50,y).lineTo(545,y).strokeColor('#d6deea').stroke()
 txt('WISERE',50,45,19,true,'#00aac6')
 txt('BẢN THỬ NGHIỆM   /   '+s.id,50,51,10,true,'#687891',495,'right')
 line(82)
 txt(title.toUpperCase(),50,110,20,true,'#192639',495,'center')
 txt(clinic+'    •    '+date(s.start),50,147,11,false,'#657289',495,'center')
 d.roundedRect(50,188,495,68,5).fill('#f1f6fa')
 txt('Người bệnh',67,199,10,false,'#627388')
 txt(name,67,221,12,true)
 txt('Mã hồ sơ',286,199,10,false,'#627388')
 txt('KH000128',286,221,12,true)
 txt('Ngày sinh',420,199,10,false,'#627388')
 txt('12/04/1992',420,221,12,true)
 paragraphs.forEach(([h,p],i)=>{txt((i+1)+'. '+h,50,288+i*100,13,true);txt(p,50,313+i*100,11.5)})
 line(584)
 txt('BÁC SĨ PHỤ TRÁCH',50,609,11,true,'#233246',220,'center')
 txt('NGƯỜI BỆNH',325,609,11,true,'#233246',220,'center')
 txt('Trần Minh Đức',50,715,12,true,'#233246',220,'center')
 txt(name,325,715,12,true,'#233246',220,'center')
 if(lines){
 d.save().translate(346,630).scale(.198).lineWidth(6).lineCap('round').lineJoin('round')
 for(const path of lines){d.moveTo(...path[0]); for(const p of path.slice(1))d.lineTo(...p);d.stroke('#183f99')}
 d.restore()
 txt('Đã ký lúc '+date(time),325,739,10,false,'#16785b',220,'center')
 }
 line(775)
 txt('Dữ liệu giả lập • Không dùng trong khám chữa bệnh',50,790,10,false,'#687891')
 txt('1 / 1',50,790,10,false,'#687891',495,'right')
 d.end()
 })
}
module.exports={pdf,title,paragraphs,name,clinic,date}
