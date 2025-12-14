import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { JournalEntry } from '../types';
import { dataService } from '../services/dataService';

export const Journal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [content, setContent] = useState('');
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    dataService.getJournal().then(setEntries);
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
      if (!content) return;
      
      const newEntry: JournalEntry = {
          id: Date.now().toString(),
          content,
          authorId: '1', // Default user (Alice)
          date: new Date().toISOString(),
          imageUrls: image ? [image] : []
      };

      await dataService.addJournal(newEntry);
      setEntries([newEntry, ...entries]);
      setIsAdding(false);
      setContent('');
      setImage(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-ink">旅行日記</h1>
        <button 
            onClick={() => setIsAdding(true)}
            className="bg-secondary text-white w-10 h-10 rounded-full shadow-soft hover:scale-110 transition-transform flex items-center justify-center"
        >
          <i className="fa-solid fa-pen-nib"></i>
        </button>
      </div>

      <div className="space-y-6">
        {entries.map(entry => (
           <Card key={entry.id} className="overflow-hidden" noPadding>
              {/* Header */}
              <div className="p-4 flex items-center gap-3">
                 <img src={entry.authorId === '1' ? "https://picsum.photos/200?random=1" : "https://picsum.photos/50?random=2"} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
                 <div>
                    <div className="font-bold text-sm">{entry.authorId === '1' ? '愛麗絲' : '夥伴'}</div>
                    <div className="text-xs text-gray-400">{new Date(entry.date).toLocaleDateString('zh-TW', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                 </div>
              </div>
              
              {/* Image */}
              {entry.imageUrls.map((url, idx) => (
                  <div key={idx} className="aspect-video bg-gray-100">
                      <img src={url} alt="Journal" className="w-full h-full object-cover" />
                  </div>
              ))}

              {/* Content */}
              <div className="p-4">
                  <p className="text-gray-600 leading-relaxed font-medium whitespace-pre-wrap">
                      {entry.content}
                  </p>
                  <div className="mt-3 flex gap-4 text-gray-400 text-sm">
                      <span className="hover:text-pink-400 transition-colors cursor-pointer"><i className="fa-regular fa-heart mr-1"></i> 12</span>
                      <span className="cursor-pointer"><i className="fa-regular fa-comment mr-1"></i> 3</span>
                  </div>
              </div>
           </Card>
        ))}
        
        {entries.length === 0 && (
            <div className="text-center py-10 text-gray-400">
                <i className="fa-solid fa-book-open text-4xl mb-3 opacity-30"></i>
                <p>還沒有日記，快來寫下第一篇回憶吧！</p>
            </div>
        )}
      </div>

      {/* Add Modal */}
      {isAdding && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
              <Card className="w-full max-w-sm animate-bounce-in max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-ink">寫日記</h3>
                      <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-ink">
                          <i className="fa-solid fa-xmark text-xl"></i>
                      </button>
                  </div>

                  <div className="space-y-4">
                      <textarea 
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          className="w-full h-32 border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-medium text-ink resize-none"
                          placeholder="今天發生了什麼有趣的事呢？..."
                          autoFocus
                      ></textarea>

                      {/* Image Uploader */}
                      <div>
                          <label className="block w-full cursor-pointer group">
                              {image ? (
                                  <div className="relative rounded-xl overflow-hidden aspect-video border-2 border-gray-200">
                                      <img src={image} className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                          <div className="bg-white/90 text-ink text-xs font-bold px-3 py-1 rounded-full shadow-sm">更換照片</div>
                                      </div>
                                  </div>
                              ) : (
                                  <div className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 bg-gray-50 group-hover:bg-gray-100 group-hover:border-primary/50 group-hover:text-primary transition-all">
                                      <i className="fa-solid fa-camera text-xl mb-1"></i>
                                      <span className="text-xs font-bold">新增相片</span>
                                  </div>
                              )}
                              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                          </label>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                      <Button variant="outline" onClick={() => setIsAdding(false)}>取消</Button>
                      <Button onClick={handleSubmit} disabled={!content}>發佈</Button>
                  </div>
              </Card>
          </div>
      )}
    </div>
  );
};