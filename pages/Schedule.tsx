import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Event, CategoryType, WeatherForecast } from '../types';
import { dataService } from '../services/dataService';

export const Schedule: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState('2023-11-15');
  const [events, setEvents] = useState<Event[]>([]);
  const [weather, setWeather] = useState<WeatherForecast | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [isNewEvent, setIsNewEvent] = useState(false);
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [countdownText, setCountdownText] = useState('');

  useEffect(() => {
    dataService.getEvents().then(data => {
        setEvents(data);
        updateCountdown(data);
    });
  }, []);

  useEffect(() => {
    setLoadingWeather(true);
    setWeather(null); // Clear previous weather while loading
    dataService.getWeather(selectedDate).then((data) => {
        setWeather(data);
        setLoadingWeather(false);
    });
  }, [selectedDate]);

  const updateCountdown = (currentEvents: Event[]) => {
      if (currentEvents.length === 0) {
          setCountdownText("還未安排行程");
          return;
      }
      // Find earliest date
      const sorted = [...currentEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const startDate = new Date(sorted[0].date);
      const today = new Date();
      // Reset time for clear day calculation
      startDate.setHours(0,0,0,0);
      today.setHours(0,0,0,0);

      const diffTime = startDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
          setCountdownText(`倒數 ${diffDays} 天！`);
      } else if (diffDays === 0) {
          setCountdownText("就是今天！");
      } else {
          setCountdownText(`旅程第 ${Math.abs(diffDays) + 1} 天`);
      }
  };

  const dates = ['2023-11-14', '2023-11-15', '2023-11-16', '2023-11-17', '2023-11-18'];

  const filteredEvents = events
    .filter(e => e.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddNew = () => {
      setEditingEvent({
          id: '', // Placeholder
          title: '',
          startTime: '09:00',
          location: '',
          category: CategoryType.SIGHTSEEING,
          date: selectedDate,
          notes: ''
      });
      setIsNewEvent(true);
  };

  const handleEditClick = (event: Event) => {
      setEditingEvent({ ...event });
      setIsNewEvent(false);
  };

  const handleSaveEdit = async () => {
    if (!editingEvent || !editingEvent.title) return;

    let newEvents = [];
    if (isNewEvent) {
        const newEvent = { ...editingEvent, id: Date.now().toString() };
        await dataService.addEvent(newEvent);
        newEvents = [...events, newEvent];
    } else {
        await dataService.updateEvent(editingEvent);
        newEvents = events.map(e => e.id === editingEvent.id ? editingEvent : e);
    }
    
    setEvents(newEvents);
    updateCountdown(newEvents);
    setEditingEvent(null);
  };

  const handleDelete = async () => {
      if (!editingEvent || isNewEvent) return;
      if (window.confirm('確定要刪除這個行程嗎？')) {
          await dataService.deleteEvent(editingEvent.id);
          const newEvents = events.filter(e => e.id !== editingEvent.id);
          setEvents(newEvents);
          updateCountdown(newEvents);
          setEditingEvent(null);
      }
  };

  const getCategoryColor = (cat: CategoryType) => {
    switch (cat) {
      case CategoryType.FOOD: return 'bg-orange-100 text-orange-600 border-orange-200';
      case CategoryType.TRANSPORT: return 'bg-blue-100 text-blue-600 border-blue-200';
      case CategoryType.SIGHTSEEING: return 'bg-green-100 text-green-600 border-green-200';
      case CategoryType.STAY: return 'bg-purple-100 text-purple-600 border-purple-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getCategoryIcon = (cat: CategoryType) => {
    switch (cat) {
      case CategoryType.FOOD: return 'fa-utensils';
      case CategoryType.TRANSPORT: return 'fa-train';
      case CategoryType.SIGHTSEEING: return 'fa-camera';
      case CategoryType.STAY: return 'fa-bed';
      case CategoryType.ACTIVITY: return 'fa-ticket';
      default: return 'fa-star';
    }
  };

  const getCategoryName = (cat: CategoryType) => {
    switch (cat) {
      case CategoryType.FOOD: return '美食';
      case CategoryType.TRANSPORT: return '交通';
      case CategoryType.SIGHTSEEING: return '景點';
      case CategoryType.STAY: return '住宿';
      case CategoryType.ACTIVITY: return '活動';
      case CategoryType.OTHER: return '其他';
      default: return cat;
    }
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
        case 'Sunny': return 'fa-sun text-orange-400';
        case 'Cloudy': return 'fa-cloud text-gray-400';
        case 'Rainy': return 'fa-cloud-showers-heavy text-blue-400';
        case 'Snowy': return 'fa-snowflake text-sky-300';
        default: return 'fa-cloud-sun text-sky-500';
    }
  };

  const getWeatherBg = (condition: string) => {
      switch (condition) {
          case 'Sunny': return 'bg-orange-50 border-orange-200';
          case 'Cloudy': return 'bg-gray-50 border-gray-200';
          case 'Rainy': return 'bg-blue-50 border-blue-200';
          case 'Snowy': return 'bg-sky-50 border-sky-200';
          default: return 'bg-sky-50 border-sky-200';
      }
  };

  return (
    <div className="space-y-6">
      {/* Header & Weather */}
      <div className="flex justify-between items-start">
        <div className="pt-2">
          <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-ink">東京行</h1>
              <button 
                onClick={handleAddNew}
                className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform hover:brightness-110"
              >
                  <i className="fa-solid fa-plus text-sm"></i>
              </button>
          </div>
          <p className="text-sm text-gray-500 font-medium mt-1">{countdownText}</p>
        </div>
        
        {/* Detailed Weather Card */}
        <Card 
            onClick={() => weather && setShowWeatherModal(true)}
            className={`min-w-[110px] !p-2 transition-all cursor-pointer hover:scale-105 active:scale-95 ${weather ? getWeatherBg(weather.condition) : 'bg-gray-50'}`}
        >
            {loadingWeather ? (
                <div className="h-14 flex items-center justify-center">
                    <i className="fa-solid fa-spinner fa-spin text-gray-300"></i>
                </div>
            ) : weather ? (
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-1">
                        <i className={`fa-solid ${getWeatherIcon(weather.condition)} text-xl`}></i>
                        <div className="text-xs font-bold text-gray-500 flex items-center">
                            <i className="fa-solid fa-umbrella text-[10px] mr-1 opacity-70"></i>
                            {weather.precipitationChance}%
                        </div>
                    </div>
                    <div className="flex items-end gap-1">
                        <span className="text-lg font-bold text-ink leading-none">{weather.tempHigh}°</span>
                        <span className="text-xs font-medium text-gray-400 mb-[2px]">/ {weather.tempLow}°</span>
                    </div>
                </div>
            ) : (
                <div className="text-xs text-center text-gray-400">No Data</div>
            )}
        </Card>
      </div>

      {/* Date Picker */}
      <div className="flex space-x-3 overflow-x-auto no-scrollbar py-2 -mx-4 px-4">
        {dates.map(date => {
          const day = new Date(date).getDate();
          // Use Chinese locale for weekday (e.g., 週一)
          const dayName = new Date(date).toLocaleDateString('zh-TW', { weekday: 'short' });
          const isSelected = selectedDate === date;
          
          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`
                flex-shrink-0 w-16 h-20 rounded-2xl flex flex-col items-center justify-center space-y-1 transition-all
                ${isSelected 
                  ? 'bg-primary text-white shadow-soft -translate-y-1' 
                  : 'bg-white text-gray-400 border-2 border-transparent'}
              `}
            >
              <span className="text-xs font-bold uppercase">{dayName}</span>
              <span className="text-xl font-bold">{day}</span>
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="relative pl-4 space-y-6">
        {/* Vertical Line */}
        <div className="absolute left-[21px] top-4 bottom-4 w-1 bg-gray-200 rounded-full"></div>

        {filteredEvents.map(event => (
          <div key={event.id} className="relative pl-8">
            {/* Dot */}
            <div className={`
              absolute left-0 top-6 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10
              ${getCategoryColor(event.category).split(' ')[0].replace('bg-', 'bg-')}
            `}></div>
            
            <Card 
                className="flex flex-col gap-2 group cursor-pointer hover:border-primary/50"
                onClick={() => handleEditClick(event)}
            >
              <div className="flex justify-between items-start">
                <span className={`px-2 py-1 rounded-lg text-xs font-bold border ${getCategoryColor(event.category)}`}>
                  <i className={`fa-solid ${getCategoryIcon(event.category)} mr-1`}></i>
                  {getCategoryName(event.category)}
                </span>
                <span className="text-xl font-bold text-primary opacity-50">{event.startTime}</span>
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-ink">{event.title}</h3>
                <div className="flex items-center text-gray-500 text-sm mt-1">
                  <i className="fa-solid fa-location-dot mr-2 text-secondary"></i>
                  {event.location}
                </div>
              </div>

              {event.notes && (
                <div className="mt-2 pt-2 border-t border-gray-100 text-sm text-gray-400 italic">
                  "{event.notes}"
                </div>
              )}
            </Card>
          </div>
        ))}
        
        {filteredEvents.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <i className="fa-solid fa-mug-hot text-4xl mb-3 opacity-50"></i>
            <p>這天還沒有安排行程哦。</p>
            <Button variant="outline" onClick={handleAddNew} className="mt-4 mx-auto">
                <i className="fa-solid fa-plus mr-2"></i> 新增行程
            </Button>
          </div>
        )}
      </div>

      {/* Weather Modal */}
      {showWeatherModal && weather && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-6 animate-fade-in">
              <Card className="w-full max-w-sm animate-bounce-in relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-24 ${getWeatherBg(weather.condition)} opacity-50`}></div>
                  <button onClick={() => setShowWeatherModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-ink z-10">
                      <i className="fa-solid fa-xmark text-xl"></i>
                  </button>
                  
                  <div className="relative pt-8 pb-2 text-center z-0">
                      <i className={`fa-solid ${getWeatherIcon(weather.condition)} text-6xl mb-4 drop-shadow-sm`}></i>
                      <div className="text-4xl font-bold text-ink mb-1">
                        {weather.tempHigh}° 
                        <span className="text-2xl text-gray-400 font-medium ml-2">{weather.tempLow}°</span>
                      </div>
                      <div className="text-gray-500 font-bold uppercase tracking-wider mb-6">{weather.condition}</div>
                      
                      <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-6">
                          <div>
                              <div className="text-xs text-gray-400 uppercase mb-1">降雨機率</div>
                              <div className="font-bold text-blue-500">
                                  <i className="fa-solid fa-droplet mr-1"></i>
                                  {weather.precipitationChance}%
                              </div>
                          </div>
                          <div>
                              <div className="text-xs text-gray-400 uppercase mb-1">風速</div>
                              <div className="font-bold text-gray-600">
                                  <i className="fa-solid fa-wind mr-1"></i>
                                  {weather.windSpeed || '--'} <span className="text-xs">km/h</span>
                              </div>
                          </div>
                          <div>
                              <div className="text-xs text-gray-400 uppercase mb-1">日出/日落</div>
                              <div className="font-bold text-orange-500 text-sm">
                                  {weather.sunrise || '--:--'} / {weather.sunset || '--:--'}
                              </div>
                          </div>
                      </div>
                  </div>
              </Card>
          </div>
      )}

      {/* Edit/Add Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
            <Card className="w-full max-w-sm animate-bounce-in max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-ink">
                        {isNewEvent ? '新增行程' : '編輯行程'}
                    </h3>
                    <button onClick={() => setEditingEvent(null)} className="text-gray-400 hover:text-ink">
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">標題</label>
                        <input 
                            type="text" 
                            value={editingEvent.title}
                            onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value})}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            placeholder="例如：參觀美術館"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">時間</label>
                            <input 
                                type="time" 
                                value={editingEvent.startTime}
                                onChange={(e) => setEditingEvent({...editingEvent, startTime: e.target.value})}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">日期</label>
                            <input 
                                type="date" 
                                value={editingEvent.date}
                                onChange={(e) => setEditingEvent({...editingEvent, date: e.target.value})}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">類別</label>
                        <select 
                            value={editingEvent.category}
                            onChange={(e) => setEditingEvent({...editingEvent, category: e.target.value as CategoryType})}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                        >
                            {Object.values(CategoryType).map(cat => (
                                <option key={cat} value={cat}>{getCategoryName(cat)}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">地點</label>
                        <div className="relative">
                            <i className="fa-solid fa-location-dot absolute left-3 top-3.5 text-gray-400"></i>
                            <input 
                                type="text" 
                                value={editingEvent.location}
                                onChange={(e) => setEditingEvent({...editingEvent, location: e.target.value})}
                                className="w-full border-2 border-gray-200 rounded-xl p-3 pl-10 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                                placeholder="例如：六本木"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">備註</label>
                        <textarea 
                            value={editingEvent.notes || ''}
                            onChange={(e) => setEditingEvent({...editingEvent, notes: e.target.value})}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink min-h-[80px]"
                            placeholder="任何細節..."
                        ></textarea>
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    {!isNewEvent && (
                        <Button variant="ghost" className="!text-red-500 !bg-red-50 hover:!bg-red-100 border-red-200" onClick={handleDelete}>
                            <i className="fa-solid fa-trash"></i>
                        </Button>
                    )}
                    <div className="flex gap-3 flex-1 justify-end">
                        <Button variant="outline" onClick={() => setEditingEvent(null)}>取消</Button>
                        <Button onClick={handleSaveEdit}>儲存</Button>
                    </div>
                </div>
            </Card>
        </div>
      )}
    </div>
  );
};