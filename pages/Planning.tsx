import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PlanningItem } from '../types';
import { dataService } from '../services/dataService';

export const Planning: React.FC = () => {
  const [items, setItems] = useState<PlanningItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'TODO' | 'PACKING' | 'SHOPPING'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [newItemType, setNewItemType] = useState<'TODO' | 'PACKING' | 'SHOPPING'>('TODO');

  useEffect(() => {
    dataService.getPlanning().then(setItems);
  }, []);

  const toggleItem = (id: string) => {
      dataService.togglePlanningItem(id);
      setItems(items.map(i => i.id === id ? {...i, isCompleted: !i.isCompleted} : i));
  };

  const handleAddItem = async () => {
    if (!newItemText.trim()) return;
    const newItem: PlanningItem = {
        id: Date.now().toString(),
        text: newItemText,
        isCompleted: false,
        type: newItemType
    };
    await dataService.addPlanningItem(newItem);
    setItems([...items, newItem]);
    setNewItemText('');
    setShowAddModal(false);
  };

  const openAddModal = () => {
    if (filter !== 'ALL') {
        setNewItemType(filter as any);
    }
    setShowAddModal(true);
  };

  const filteredItems = filter === 'ALL' ? items : items.filter(i => i.type === filter);

  const getFilterLabel = (f: string) => {
      switch(f) {
          case 'ALL': return '全部';
          case 'TODO': return '待辦';
          case 'PACKING': return '打包';
          case 'SHOPPING': return '購物';
          default: return f;
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-ink">準備清單</h1>
        <button 
            onClick={openAddModal}
            className="bg-secondary text-white w-10 h-10 rounded-full shadow-soft hover:scale-110 transition-transform flex items-center justify-center"
        >
          <i className="fa-solid fa-plus"></i>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white/50 p-1 rounded-xl gap-1">
        {(['ALL', 'TODO', 'PACKING', 'SHOPPING'] as const).map(f => (
            <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${filter === f ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}
            >
                {getFilterLabel(f)}
            </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2">
        {filteredItems.map(item => (
            <div 
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`
                    group flex items-center p-3 rounded-xl bg-white border-2 border-transparent transition-all cursor-pointer
                    ${item.isCompleted ? 'opacity-50' : 'shadow-soft border-white'}
                `}
            >
                <div className={`
                    w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-3 transition-colors
                    ${item.isCompleted ? 'bg-primary border-primary' : 'border-gray-300 group-hover:border-primary'}
                `}>
                    {item.isCompleted && <i className="fa-solid fa-check text-white text-xs"></i>}
                </div>
                <span className={`font-bold ${item.isCompleted ? 'line-through text-gray-400' : 'text-ink'}`}>
                    {item.text}
                </span>
                <div className="ml-auto">
                    {item.type === 'PACKING' && <i className="fa-solid fa-suitcase text-gray-300 text-xs"></i>}
                    {item.type === 'SHOPPING' && <i className="fa-solid fa-bag-shopping text-gray-300 text-xs"></i>}
                </div>
            </div>
        ))}
        {filteredItems.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">
                目前沒有項目
            </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
              <Card className="w-full max-w-sm animate-bounce-in">
                  <h3 className="text-xl font-bold mb-4">新增項目</h3>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase block mb-1">內容</label>
                          <input 
                            type="text" 
                            value={newItemText}
                            onChange={(e) => setNewItemText(e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-primary outline-none transition-colors bg-gray-50 font-bold text-ink"
                            placeholder="輸入項目名稱..."
                            autoFocus
                          />
                      </div>

                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase block mb-1">類型</label>
                          <div className="flex bg-gray-100 p-1 rounded-xl">
                            {(['TODO', 'PACKING', 'SHOPPING'] as const).map(t => (
                                <button
                                    key={t}
                                    onClick={() => setNewItemType(t)}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${newItemType === t ? 'bg-white shadow-sm text-primary' : 'text-gray-400'}`}
                                >
                                    {getFilterLabel(t)}
                                </button>
                            ))}
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                      <Button variant="outline" onClick={() => setShowAddModal(false)}>取消</Button>
                      <Button onClick={handleAddItem}>新增</Button>
                  </div>
              </Card>
          </div>
      )}
    </div>
  );
};