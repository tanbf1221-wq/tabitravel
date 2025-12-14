import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Booking } from '../types';
import { dataService } from '../services/dataService';

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<'FLIGHT' | 'HOTEL' | 'TICKET'>('FLIGHT');
  
  // Add Flight Form State
  const [flightNum, setFlightNum] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [depart, setDepart] = useState('');
  const [arrive, setArrive] = useState('');
  const [seat, setSeat] = useState('');

  // Add Hotel Form State
  const [hotelName, setHotelName] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  // Add Ticket Form State
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketDate, setTicketDate] = useState('');
  const [ticketFile, setTicketFile] = useState<string | null>(null);

  useEffect(() => {
    dataService.getBookings().then(setBookings);
  }, []);

  const handleUnlock = (id: string) => {
    const pin = prompt("請輸入安全 PIN 碼 (試試 007):");
    if (pin === '007') {
      alert("解鎖成功！您現在可以查看詳細資訊。");
    } else {
      alert("PIN 碼錯誤");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTicketFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setFlightNum('');
    setFrom('');
    setTo('');
    setDepart('');
    setArrive('');
    setSeat('');
    setHotelName('');
    setHotelAddress('');
    setCheckIn('');
    setCheckOut('');
    setTicketTitle('');
    setTicketDate('');
    setTicketFile(null);
    setShowAddModal(false);
  };

  const handleAddBooking = async () => {
    if (addType === 'FLIGHT') {
        if (!flightNum || !from || !to) {
            alert("請填寫航班號碼與起降地點。");
            return;
        }

        const newBooking: Booking = {
          id: Date.now().toString(),
          type: 'FLIGHT',
          title: `飛往 ${to}`,
          referenceCode: flightNum,
          details: {
            from: from.toUpperCase(),
            to: to.toUpperCase(),
            depart,
            arrive,
            seat: seat || 'TBD'
          },
          isLocked: false
        };
        await dataService.addBooking(newBooking);
        setBookings([newBooking, ...bookings]);
    } else if (addType === 'HOTEL') {
        if (!hotelName || !checkIn || !checkOut) {
            alert("請填寫飯店名稱與入住日期。");
            return;
        }

        const newBooking: Booking = {
            id: Date.now().toString(),
            type: 'HOTEL',
            title: hotelName,
            referenceCode: `BK-${Math.floor(Math.random() * 10000)}`,
            details: {
                checkIn,
                checkOut,
                address: hotelAddress || '未填寫地址',
                price: 0 // Default or add input if needed
            },
            isLocked: false
        };
        await dataService.addBooking(newBooking);
        setBookings([newBooking, ...bookings]);
    } else if (addType === 'TICKET') {
        if (!ticketTitle) {
            alert("請填寫票券名稱。");
            return;
        }
        const newBooking: Booking = {
            id: Date.now().toString(),
            type: 'TICKET',
            title: ticketTitle,
            referenceCode: `TKT-${Math.floor(Math.random() * 10000)}`,
            details: {
                date: ticketDate,
            },
            files: ticketFile ? [ticketFile] : [],
            isLocked: false
        };
        await dataService.addBooking(newBooking);
        setBookings([newBooking, ...bookings]);
    }
    
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-ink">我的預訂</h1>
         <Button onClick={() => setShowAddModal(true)} variant="secondary" className="!py-2 !px-4 text-sm">
             <i className="fa-solid fa-plus"></i> 新增預訂
         </Button>
      </div>

      {bookings.map(booking => {
        if (booking.type === 'FLIGHT') {
          return (
            <div key={booking.id} className="relative mb-6">
              {/* Boarding Pass Style */}
              <div className="bg-white rounded-2xl shadow-soft overflow-hidden border-2 border-primary/20">
                <div className="bg-primary p-4 text-white flex justify-between items-center">
                  <span className="font-bold text-lg"><i className="fa-solid fa-plane-departure mr-2"></i> {booking.referenceCode}</span>
                  <span className="text-primary-100 text-sm font-mono font-bold">登機證</span>
                </div>
                <div className="p-4 relative">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-ink">{booking.details.from}</div>
                      <div className="text-xs text-gray-400">出發地</div>
                    </div>
                    <div className="flex-1 px-4 flex flex-col items-center">
                      <i className="fa-solid fa-plane text-secondary text-xl"></i>
                      <div className="w-full h-[2px] bg-gray-200 mt-2 relative">
                        <div className="absolute w-2 h-2 rounded-full bg-gray-300 left-0 -top-[3px]"></div>
                        <div className="absolute w-2 h-2 rounded-full bg-gray-300 right-0 -top-[3px]"></div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">直飛</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-ink">{booking.details.to}</div>
                      <div className="text-xs text-gray-400">目的地</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 border-t border-dashed border-gray-300 pt-4">
                     <div>
                        <div className="text-xs text-gray-400 uppercase">登機時間</div>
                        <div className="font-bold text-ink">{booking.details.depart || '--:--'}</div>
                     </div>
                     <div>
                        <div className="text-xs text-gray-400 uppercase">抵達時間</div>
                        <div className="font-bold text-ink">{booking.details.arrive || '--:--'}</div>
                     </div>
                     <div>
                        <div className="text-xs text-gray-400 uppercase">座位</div>
                        <div className="font-bold text-ink">{booking.details.seat}</div>
                     </div>
                  </div>
                </div>
                {/* Perforated edge effect */}
                <div className="h-4 bg-gray-100 flex items-center justify-between px-2">
                    {[...Array(20)].map((_, i) => (
                         <div key={i} className="w-2 h-2 rounded-full bg-paper"></div>
                    ))}
                </div>
              </div>
            </div>
          );
        }

        if (booking.type === 'HOTEL') {
          return (
            <Card key={booking.id} className="relative overflow-hidden mb-6" noPadding>
              <div className="h-32 bg-gray-200 relative">
                  <img src={`https://picsum.photos/400/200?random=${booking.id}`} className="w-full h-full object-cover" alt="Hotel" />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                    {booking.isLocked && <i className="fa-solid fa-lock text-secondary mr-1"></i>}
                    已確認
                  </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-ink mb-1">{booking.title}</h3>
                <p className="text-sm text-gray-500 mb-4"><i className="fa-solid fa-location-dot mr-1"></i> {booking.details.address}</p>
                
                <div className="bg-paper rounded-xl p-3 flex justify-between items-center mb-4">
                  <div>
                    <div className="text-xs text-gray-400">入住</div>
                    <div className="font-bold">{booking.details.checkIn}</div>
                  </div>
                  <i className="fa-solid fa-arrow-right text-gray-300"></i>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">退房</div>
                    <div className="font-bold">{booking.details.checkOut}</div>
                  </div>
                </div>

                <Button variant="outline" fullWidth onClick={() => handleUnlock(booking.id)}>
                   <i className="fa-solid fa-file-invoice mr-2"></i> 查看憑證
                </Button>
              </div>
            </Card>
          );
        }

        if (booking.type === 'TICKET') {
          return (
            <Card key={booking.id} className="mb-6 flex flex-col gap-3">
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center text-primary border-2 border-primary/20">
                          <i className="fa-solid fa-ticket text-xl"></i>
                      </div>
                      <div>
                          <h3 className="font-bold text-ink">{booking.title}</h3>
                          <div className="text-xs text-gray-400 mt-1">
                              <i className="fa-regular fa-calendar mr-1"></i>
                              {booking.details.date || '無指定日期'}
                          </div>
                      </div>
                  </div>
                  <div className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
                      {booking.referenceCode}
                  </div>
               </div>

               {booking.files && booking.files.length > 0 && (
                   <div className="mt-2">
                       {booking.files[0].startsWith('data:image') ? (
                           <div className="rounded-xl overflow-hidden border-2 border-gray-100 relative group cursor-pointer" onClick={() => {
                               const win = window.open();
                               if(win) {
                                   win.document.write(`<img src="${booking.files![0]}" style="max-width:100%"/>`);
                               }
                           }}>
                               <img src={booking.files[0]} alt="Ticket" className="w-full h-32 object-cover" />
                               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                   <i className="fa-solid fa-expand text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md"></i>
                               </div>
                           </div>
                       ) : (
                           <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                               <div className="flex items-center gap-2">
                                   <i className="fa-solid fa-file-lines text-gray-400"></i>
                                   <span className="text-sm text-gray-500 font-bold">附件檔案</span>
                               </div>
                               <a href={booking.files[0]} download="ticket-file" className="text-xs bg-white border border-gray-200 px-3 py-1 rounded-lg font-bold text-primary hover:bg-gray-50">
                                   下載
                               </a>
                           </div>
                       )}
                   </div>
               )}
            </Card>
          );
        }

        return null;
      })}

      {/* Add Booking Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
              <Card className="w-full max-w-sm animate-bounce-in max-h-[90vh] overflow-y-auto">
                  <h3 className="text-xl font-bold mb-4 text-ink">新增預訂</h3>

                  {/* Type Selector */}
                  <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                      <button 
                        onClick={() => setAddType('FLIGHT')}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${addType === 'FLIGHT' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                      >
                          <i className="fa-solid fa-plane mr-2"></i> 機票
                      </button>
                      <button 
                        onClick={() => setAddType('HOTEL')}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${addType === 'HOTEL' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                      >
                          <i className="fa-solid fa-hotel mr-2"></i> 住宿
                      </button>
                      <button 
                        onClick={() => setAddType('TICKET')}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${addType === 'TICKET' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                      >
                          <i className="fa-solid fa-ticket mr-2"></i> 票券
                      </button>
                  </div>
                  
                  {/* FLIGHT FORM */}
                  {addType === 'FLIGHT' && (
                    <div className="space-y-4">
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase block mb-1">航班代號</label>
                          <input 
                            type="text" 
                            value={flightNum}
                            onChange={(e) => setFlightNum(e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            placeholder="例如：JL-802"
                          />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">出發 (代碼)</label>
                              <input 
                                type="text" 
                                value={from}
                                onChange={(e) => setFrom(e.target.value.toUpperCase())}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink uppercase"
                                placeholder="TPE"
                                maxLength={3}
                              />
                          </div>
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">抵達 (代碼)</label>
                              <input 
                                type="text" 
                                value={to}
                                onChange={(e) => setTo(e.target.value.toUpperCase())}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink uppercase"
                                placeholder="NRT"
                                maxLength={3}
                              />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">出發時間</label>
                              <input 
                                type="time" 
                                value={depart}
                                onChange={(e) => setDepart(e.target.value)}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                              />
                          </div>
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">抵達時間</label>
                              <input 
                                type="time" 
                                value={arrive}
                                onChange={(e) => setArrive(e.target.value)}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                              />
                          </div>
                      </div>

                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase block mb-1">座位 (選填)</label>
                          <input 
                            type="text" 
                            value={seat}
                            onChange={(e) => setSeat(e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            placeholder="例如：42A"
                          />
                      </div>
                    </div>
                  )}

                  {/* HOTEL FORM */}
                  {addType === 'HOTEL' && (
                      <div className="space-y-4">
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">飯店名稱</label>
                              <input 
                                type="text" 
                                value={hotelName}
                                onChange={(e) => setHotelName(e.target.value)}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                placeholder="例如：APA Hotel"
                              />
                          </div>

                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">地址</label>
                              <div className="relative">
                                <i className="fa-solid fa-map-pin absolute left-3 top-3.5 text-gray-400"></i>
                                <input 
                                    type="text" 
                                    value={hotelAddress}
                                    onChange={(e) => setHotelAddress(e.target.value)}
                                    className="w-full border-2 border-gray-200 rounded-xl p-3 pl-10 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                    placeholder="飯店地址"
                                />
                              </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">入住日期</label>
                                  <input 
                                    type="date" 
                                    value={checkIn}
                                    onChange={(e) => setCheckIn(e.target.value)}
                                    className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                  />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">退房日期</label>
                                  <input 
                                    type="date" 
                                    value={checkOut}
                                    onChange={(e) => setCheckOut(e.target.value)}
                                    className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                  />
                              </div>
                          </div>
                      </div>
                  )}

                  {/* TICKET FORM */}
                  {addType === 'TICKET' && (
                      <div className="space-y-4">
                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">票券名稱</label>
                              <input 
                                type="text" 
                                value={ticketTitle}
                                onChange={(e) => setTicketTitle(e.target.value)}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                placeholder="例如：迪士尼樂園門票"
                              />
                          </div>

                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">使用日期 (選填)</label>
                              <input 
                                type="date" 
                                value={ticketDate}
                                onChange={(e) => setTicketDate(e.target.value)}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                              />
                          </div>

                          <div>
                              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">上傳憑證/圖片</label>
                              <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-primary/50 rounded-xl bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors relative overflow-hidden">
                                  {ticketFile ? (
                                      <div className="text-center">
                                          {ticketFile.startsWith('data:image') ? (
                                              <img src={ticketFile} className="h-24 w-full object-cover opacity-80" />
                                          ) : (
                                              <div className="text-primary font-bold"><i className="fa-solid fa-check mr-2"></i>已選取檔案</div>
                                          )}
                                      </div>
                                  ) : (
                                      <div className="text-center text-primary/60">
                                          <i className="fa-solid fa-cloud-arrow-up text-2xl mb-1"></i>
                                          <div className="text-xs font-bold">點擊上傳</div>
                                      </div>
                                  )}
                                  <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,application/pdf" />
                              </label>
                          </div>
                      </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mt-6">
                      <Button variant="outline" onClick={resetForm}>取消</Button>
                      <Button onClick={handleAddBooking}>建立預訂</Button>
                  </div>
              </Card>
          </div>
      )}
    </div>
  );
};